PRAGMA foreign_keys = ON;

CREATE TABLE editions (
  id TEXT PRIMARY KEY,
  source_commit TEXT NOT NULL CHECK(length(source_commit)=40),
  source_path TEXT NOT NULL,
  source_status TEXT NOT NULL,
  as_of TEXT NOT NULL,
  state TEXT NOT NULL DEFAULT 'staged' CHECK(state IN ('staged','published','retired'))
);
CREATE UNIQUE INDEX one_published_edition ON editions (state) WHERE state='published';

CREATE TABLE topics (
  edition_id TEXT NOT NULL REFERENCES editions(id),
  slug TEXT NOT NULL CHECK(length(slug) BETWEEN 1 AND 80),
  title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 180),
  description TEXT NOT NULL,
  overview TEXT NOT NULL,
  subtopics_json TEXT NOT NULL CHECK(json_valid(subtopics_json)),
  PRIMARY KEY(edition_id, slug)
);
CREATE TABLE topic_links (
  edition_id TEXT NOT NULL,
  from_slug TEXT NOT NULL,
  to_slug TEXT NOT NULL,
  PRIMARY KEY(edition_id, from_slug, to_slug),
  FOREIGN KEY(edition_id, from_slug) REFERENCES topics(edition_id,slug),
  FOREIGN KEY(edition_id, to_slug) REFERENCES topics(edition_id,slug),
  CHECK(from_slug<>to_slug)
);
CREATE INDEX topic_title ON topics(edition_id, title);
