// Relative base, so the build works under any GitHub Pages path.
const built = new Date().toISOString();

// version.json lets an old cached copy of the page find out that a newer one is live.
const version = {
  name: 'version',
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ built }) });
  },
};

export default { base: './', define: { __BUILT__: JSON.stringify(built) }, plugins: [version] };
