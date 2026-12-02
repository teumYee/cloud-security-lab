"""Create GitHub issues for recent AWS Security Bulletin entries."""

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


FEED_URL = "https://aws.amazon.com/security/security-bulletins/rss/feed/"
GITHUB_API = "https://api.github.com"
MAX_AGE = timedelta(days=7)


def request(url: str, *, token: str | None = None, method: str = "GET", data: bytes | None = None):
    headers = {"User-Agent": "cloud-security-lab-issue-bot/1.0"}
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
                "summary": clean_text(summary)[:3000],
            }
        )
    return results


def existing_issue_bodies(repo: str, token: str) -> set[str]:
    bodies: set[str] = set()
    page = 1
    while True:
        url = f"{GITHUB_API}/repos/{repo}/issues?state=all&per_page=100&page={page}"
        issues = json.loads(request(url, token=token))
        if not issues:
            break
        bodies.update(issue.get("body") or "" for issue in issues if "pull_request" not in issue)
        if len(issues) < 100:
            break
        page += 1
    return bodies


def create_issue(repo: str, token: str, entry: dict[str, str | datetime]) -> None:
    link = str(entry["link"])
    marker = f"<!-- source-url: {link} -->"
    published = entry["published"]
    assert isinstance(published, datetime)
    body = (
        f"{marker}\n"
        "## Summary\n"
        f"{entry['summary'] or 'Open the AWS security bulletin for details.'}\n\n"
        "## Bulletin details\n"
        f"- Published (UTC): {published:%Y-%m-%d %H:%M}\n"
        f"- Source: [AWS Security Bulletins]({link})\n\n"
        "> Automatically collected bulletin. Check the source for affected services and remediation steps.\n"
    )
    payload = {"title": f"[AWS Security] {entry['title']}", "body": body}
    url = f"{GITHUB_API}/repos/{repo}/issues"
    request(url, token=token, method="POST", data=json.dumps(payload).encode())
    print(f"Created issue for: {entry['title']}")


def main() -> int:
    repo = os.environ.get("GITHUB_REPOSITORY")
    token = os.environ.get("GITHUB_TOKEN")
    if not repo or not token:
        print("GITHUB_REPOSITORY and GITHUB_TOKEN are required.", file=sys.stderr)
        return 2

    entries = read_feed()
    bodies = existing_issue_bodies(repo, token)
    created = 0
    for entry in entries:
        marker = f"<!-- source-url: {entry['link']} -->"
        if any(marker in body for body in bodies):
            continue
        create_issue(repo, token, entry)
        bodies.add(marker)
        created += 1
    print(f"Processed {len(entries)} recent AWS bulletins; created {created} issue(s).")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except (urllib.error.URLError, ET.ParseError, TimeoutError) as error:
        print(f"Security bulletin collection failed: {error}", file=sys.stderr)
        raise SystemExit(1)

