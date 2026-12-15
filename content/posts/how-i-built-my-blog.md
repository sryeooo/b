---
title: "How I Built My Blog"
subtitle: "From hand-written HTML to a file-based static blog"
description: "This post covers the tools and tech stack I used to build this blog from scratch."
slug: how-i-built-my-blog
publishedAt: "2025-01-12T02:00:00+01:00"
category: Web Dev
tags: [astro, html, static-sites]
status: published
featured: true
cover: ../covers/code.svg
coverAlt: Code brackets on a pastel blue background
---

When I started this blog it was a handful of hand-written HTML files. It worked, but every new post meant copying a page, editing the header, and updating three lists by hand. That does not scale past a dozen articles.

## The idea

Every article is **one Markdown file**. A static site generator reads the front matter, builds the pages, sorts them by publish time and produces plain HTML. No database, no server.

## The stack

- **Astro** for static site generation and content collections
- **Markdown** with YAML front matter for the posts
- **Shiki** for build-time syntax highlighting (no client-side JavaScript needed)
- **GitHub Actions** to rebuild and deploy on a schedule

## A tiny example

Here is the program I wrote for my very first C lesson:

```c
#include <stdio.h>

int main(void) {
    printf("hello world!\n");
    return 0;
}
```

## What I learned

نمی‌دانم
わからない
je ne sais pas
idk 

