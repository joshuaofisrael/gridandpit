export default {
  eleventyComputed: {
    title: (data) => data.decision?.title || "Stewards' decision",
    summary: (data) => data.decision?.summary || "",
    date: (data) => data.decision?.date,
  },
};
