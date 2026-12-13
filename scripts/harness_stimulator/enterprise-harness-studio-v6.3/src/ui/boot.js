/* Starts the Studio after every module has registered itself. Exposes a small test hook. */
Studio.start();
window.__studio = {
  H: Studio.H,
  projects: Studio.projects,
  S: Studio.S,
  registry: Studio.registry
};
