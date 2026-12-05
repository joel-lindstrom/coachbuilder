# CoachBuilder

A runnable prototype for volunteer coaches to build a season, open practice plans, reflect on progress, and maintain a coaching library of skills, drills, practice plans, character lessons, and optional Bible lessons.

**[Open the app](https://joel-lindstrom.github.io/coachbuilder/)**

[Download the screenshot user guide](CoachBuilder-User-Guide.pdf)

## Try it

Create a season, choose the team's age, experience, practice length, and skill goals, then build the plan. Use Library to review or add ingredients and link drills to skills. Bible lesson drafts must be reviewed and marked ready before they are eligible for planning.

## Prototype behavior

Planning currently uses rules to select and combine library ingredients; it does not call an AI service. Work is saved in localStorage in the current browser for this website. It is not shared across devices or coaches. Use About this preview → Download my work to export a backup.

## Hosting

This is a static app with no build step or backend. GitHub Pages serves the main branch's root folder. All required assets are included. To run locally, serve this folder with any static web server and open index.html.
