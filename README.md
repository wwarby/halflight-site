# halflight-site

The website for [Halflight Watch Faces](https://halflight.wwarby.com), original watch faces for Garmin. GitHub Pages
builds it with Jekyll on every push to `main`.

This repo is generated: the source lives in a private repo with the faces themselves, and each release is exported
here with `site/scripts/export_public.py`. Change the site there, not here.

Local preview: `bundle install && bundle exec jekyll serve`.

Fonts: Inter, Cormorant Garamond and Doto, under the SIL Open Font License (`assets/fonts/OFL.txt`).
