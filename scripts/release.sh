#!/bin/bash
set -e
# Release only after owner approval + passing tests. See docs/ROADMAP.md.
npm test
echo 'Ready to tag manually after owner approval.'
