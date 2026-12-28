# mergefloor.com

The website of [MergeFloor](https://github.com/mergefloor/mergefloor). It has static files only, on Cloudflare Workers.

```sh
pnpm install
pnpm dev       # http://localhost:8787
pnpm check     # the check that CI runs
```

A merge to `main` publishes the site. The domains and DNS records are in [mergefloor/infrastructure](https://github.com/mergefloor/infrastructure).

The pictures in `public/shots` come from `mergefloor --demo` in the app, so all their data is invented.

## License

[FSL-1.1-ALv2](LICENSE.md). This is a source available license. It is not an open source license.

You can use, copy, change and self-host the files. You can use them inside a company. You cannot offer them as a commercial product or service that competes with MergeFloor. Each version becomes Apache 2.0 two years after its release. Versions before this change stay under MIT.

The Barlow font has the [SIL Open Font License](public/fonts/OFL.txt).
