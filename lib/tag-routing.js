// Tag URLs that duplicate a stronger index. The destination lists the same stories,
// or a superset of them. Single story tags are redirected in the build, not here.
export const tagRedirects = {
  "formula-1": "/archive/",
  gen4: "/tags/formula-e/",
  vegas: "/hubs/las-vegas/",
  "las-vegas": "/hubs/las-vegas/",
  "las-vegas-gp": "/hubs/las-vegas/",
  "las-vegas-grand-prix": "/hubs/las-vegas/",
  austin: "/hubs/austin/",
  miami: "/hubs/miami/",
  cadillac: "/hubs/cadillac/",
};

export const categoryRedirects = [
  ["news", "/topics/news/"],
  ["driver-market", "/topics/driver-market/"],
  ["teams", "/topics/teams/"],
  ["results", "/topics/results/"],
  ["standings", "/topics/standings/"],
  ["rules", "/topics/rules/"],
  ["race-times", "/topics/race-times/"],
];
