#!/bin/bash
# build.sh [story]  bundle src/<name>.js and print shot timing. "build.sh lookbook" shows every look.
set -e; npx esbuild src/${1:-story}.js --bundle --format=iife --loader:.json=json --outfile=bundle.js --log-level=warning; node tools/render.mjs info
