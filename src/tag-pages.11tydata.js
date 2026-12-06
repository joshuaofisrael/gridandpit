import tagEssays from "./_data/tag-essays.js";

export default {
  eleventyComputed: {
    title(data) {
      return data.tag || "Tag";
    },
    summary(data) {
      return tagEssays[data.tag]?.summary || "";
    },
  },
};
