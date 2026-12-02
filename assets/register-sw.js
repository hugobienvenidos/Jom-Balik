if ("serviceWorker" in navigator && window.isSecureContext) {
  navigator.serviceWorker.register("./sw.js").catch(error => {
    console.warn("Le mode hors ligne n’a pas pu être activé.", error);
  });
}
