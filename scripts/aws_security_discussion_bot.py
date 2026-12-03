"""Publish recent AWS Security Bulletins in a daily GitHub Discussion."""

from __future__ import annotations

import email.utils
import html
import json
import os
import re
import sys
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo


FEED_URL = "https://aws.amazon.com/security/security-bulletins/rss/feed/"
GITHUB_API = "https://api.github.com"
MAX_AGE = timedelta(days=7)
SUMMARY_LIMIT = 1200
DISCUSSION_QUERY = """
query($owner: String!, $name: String!) {
  repository(owner: $owner, name: $name) {
    id
    hasDiscussionsEnabled
    discussionCategories(first: 100) {
      nodes { id name slug }
    }
    discussions(first: 14, orderBy: { field: CREATED_AT, direction: DESC }) {
      nodes { id title body url category { slug } }
    }
  }
}
"""


def request(url: str, *, token: str | None = None, method: str = "GET", data: bytes | None = None):
    headers = {"User-Agent": "cloud-security-lab-discussion-bot/1.0"}
    if token:
        headers.update(
            {
                "Accept": "application/vnd.github+json",
                "Authorization": f"Bearer {token}",
                "X-GitHub-Api-Version": "2022-11-28",
            }
        )
    if data is not None:
        headers["Content-Type"] = "application/json"
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    with urllib.request.urlopen(req, timeout=30) as response:
        return response.read()


def graphql(token: str, query: str, variables: dict[str, object]) -> dict:
    payload = {"query": query, "variables": variables}
    response = json.loads(
        request(
            f"{GITHUB_API}/graphql",
            token=token,
            method="POST",
            data=json.dumps(payload).encode("utf-8"),
        )
    )
    if response.get("errors"):
        messages = "; ".join(error.get("message", "Unknown GraphQL error") for error in response["errors"])
        raise RuntimeError(f"GitHub GraphQL request failed: {messages}")
    return response["data"]


def local_name(tag: str) -> str:
    return tag.rsplit("}", 1)[-1].lower()


def child_text(element: ET.Element, names: set[str]) -> str:
    for child in element.iter():
        if child is not element and local_name(child.tag) in names and child.text:
            return child.text.strip()
    return ""


def parse_date(value: str) -> datetime | None:
    if not value:
        return None
    try:
        parsed = email.utils.parsedate_to_datetime(value)
    except (TypeError, ValueError):
        try:
            parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
        except ValueError:
            return None
    if parsed.tzinfo is None:
        parsed = parsed.replace(tzinfo=timezone.utc)
    return parsed.astimezone(timezone.utc)


def clean_text(value: str) -> str:
    value = re.sub(r"<[^>]+>", " ", value)
    return re.sub(r"\s+", " ", html.unescape(value)).strip()


def read_feed() -> list[dict[str, str | datetime]]:
    root = ET.fromstring(request(FEED_URL))
    entries = [node for node in root.iter() if local_name(node.tag) in {"item", "entry"}]
    cutoff = datetime.now(timezone.utc) - MAX_AGE
    results = []

    for entry in entries:
        title = child_text(entry, {"title"})
        link = ""
        for child in entry:
            if local_name(child.tag) == "link":
                link = child.attrib.get("href", "") or (child.text or "").strip()
                if link:
                    break
        if not link:
            link = child_text(entry, {"guid", "id"})

        published_text = child_text(entry, {"pubdate", "published", "updated", "date"})
        published = parse_date(published_text)
        if not title or not link or not published or published < cutoff:
            continue

        summary = child_text(entry, {"description", "summary", "encoded"})
        results.append(
            {
                "title": clean_text(title),
                "link": link,
                "published": published,
                "summary": clean_text(summary)[:SUMMARY_LIMIT],
            }
        )
    return results


def existing_issue_bodies(repo: str, token: str) -> set[str]:
    bodies: set[str] = set()
    page = 1
    since = (datetime.now(timezone.utc) - MAX_AGE).strftime("%Y-%m-%dT%H:%M:%SZ")
    while True:
        url = (
            f"{GITHUB_API}/repos/{repo}/issues?state=all&since={since}"
            f"&per_page=100&page={page}"
        )
        issues = json.loads(request(url, token=token))
        if not issues:
            break
        bodies.update(issue.get("body") or "" for issue in issues if "pull_request" not in issue)
        if len(issues) < 100:
            break
        page += 1
    return bodies


def source_urls(bodies: list[str] | set[str]) -> set[str]:
    return {
        match
        for body in bodies
        for match in re.findall(r"<!-- source-url: (.*?) -->", body)
    }


def render_entry(entry: dict[str, str | datetime]) -> str:
    published = entry["published"]
    assert isinstance(published, datetime)
    link = str(entry["link"])
    summary = str(entry["summary"]) or "Open the AWS security bulletin for details."
    return (
        f"<!-- source-url: {link} -->\n"
        f"### {entry['title']}\n\n"
        f"- Published (UTC): {published:%Y-%m-%d %H:%M}\n"
        f"- Source: [AWS Security Bulletins]({link})\n\n"
        f"{summary}"
    )


def find_repository_state(token: str, repo: str, category_slug: str) -> tuple[str, str, list[dict]]:
    owner, name = repo.split("/", 1)
    data = graphql(token, DISCUSSION_QUERY, {"owner": owner, "name": name})
    repository = data.get("repository")
    if not repository:
        raise RuntimeError(f"Repository {repo} was not found or is not accessible to this token.")
    if not repository["hasDiscussionsEnabled"]:
        raise RuntimeError("GitHub Discussions is disabled. Enable it in the repository settings first.")

    categories = repository["discussionCategories"]["nodes"]
    category = next((item for item in categories if item["slug"] == category_slug), None)
    if not category:
        available = ", ".join(item["slug"] for item in categories) or "none"
        raise RuntimeError(
            f"Discussion category '{category_slug}' was not found. Available category slugs: {available}."
        )
    discussions = repository["discussions"]["nodes"]
    return repository["id"], category["id"], discussions


def publish_digest(
    token: str,
    repository_id: str,
    category_id: str,
    discussions: list[dict],
    entries: list[dict[str, str | datetime]],
    repo: str,
    category_slug: str,
) -> None:
    digest_date = datetime.now(ZoneInfo("Asia/Seoul")).date().isoformat()
    title = f"AWS Security Bulletin Digest - {digest_date} (KST)"
    discussion_bodies = [item.get("body") or "" for item in discussions]
    known_urls = source_urls(discussion_bodies)

    current = next(
        (
            item
            for item in discussions
            if item["title"] == title and item["category"]["slug"] == category_slug
        ),
        None,
    )
    issue_bodies = existing_issue_bodies(repo, token)
    known_urls.update(source_urls(issue_bodies))
    new_entries = [entry for entry in entries if str(entry["link"]) not in known_urls]
    if not new_entries:
        print("No unposted AWS bulletins found.")
        return

    if current:
        body = current.get("body") or ""
        discussion_id = current["id"]
        mutation = """
        mutation($discussionId: ID!, $body: String!) {
          updateDiscussion(input: { discussionId: $discussionId, body: $body }) {
            discussion { id url }
          }
        }
        """
        variables = {"discussionId": discussion_id, "body": f"{body.rstrip()}\n\n" + "\n\n".join(map(render_entry, new_entries))}
        result = graphql(token, mutation, variables)["updateDiscussion"]["discussion"]
        action = "Updated"
    else:
        body = (
            f"# AWS Security Bulletin Digest - {digest_date} (KST)\n\n"
            "Automatically collected from the official AWS Security Bulletins feed. "
            "This discussion is updated when new bulletins arrive.\n\n"
            + "\n\n".join(map(render_entry, new_entries))
        )
        mutation = """
        mutation($repositoryId: ID!, $categoryId: ID!, $title: String!, $body: String!) {
          createDiscussion(input: {
            repositoryId: $repositoryId,
            categoryId: $categoryId,
            title: $title,
            body: $body
          }) {
            discussion { id url }
          }
        }
        """
        variables = {
            "repositoryId": repository_id,
            "categoryId": category_id,
            "title": title,
            "body": body,
        }
        result = graphql(token, mutation, variables)["createDiscussion"]["discussion"]
        action = "Created"

    print(f"{action} daily discussion: {result['url']} ({len(new_entries)} new bulletin(s))")


def main() -> int:
    repo = os.environ.get("GITHUB_REPOSITORY")
    token = os.environ.get("GITHUB_TOKEN")
    category_slug = os.environ.get("DISCUSSION_CATEGORY_SLUG", "general")
    if not repo or not token:
        print("GITHUB_REPOSITORY and GITHUB_TOKEN are required.", file=sys.stderr)
        return 2

    entries = read_feed()
    repository_id, category_id, discussions = find_repository_state(token, repo, category_slug)
    publish_digest(token, repository_id, category_id, discussions, entries, repo, category_slug)
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except (urllib.error.URLError, ET.ParseError, TimeoutError, RuntimeError) as error:
        print(f"Security bulletin collection failed: {error}", file=sys.stderr)
        raise SystemExit(1)
