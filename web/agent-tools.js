// Offers read-only tools to AI agents running in the visitor's browser (WebMCP).
// Browsers without WebMCP skip this file's work entirely.
(function () {
  var modelContext = navigator.modelContext || document.modelContext;
  if (!modelContext || !modelContext.registerTool) return;

  var pages = ["home", "about", "contact", "five-levers", "elections", "events",
               "lobby-day-2026", "OctoberEarthDay2022", "terms"];

  function text(value) {
    return { content: [{ type: "text", text: value }] };
  }

  async function load(path) {
    var response = await fetch(path);
    if (!response.ok) throw new Error("Could not load " + path + " (" + response.status + ")");
    return response.text();
  }

  modelContext.registerTool({
    name: "get_chapter_info",
    description: "Get an overview of the Citizens' Climate Lobby Silicon Valley East chapter: area covered, meeting schedule, how to join, contact email, and a list of pages.",
    inputSchema: { type: "object", properties: {} },
    annotations: { readOnlyHint: true },
    execute: async function () {
      return text(await load("/llms.txt"));
    }
  });

  modelContext.registerTool({
    name: "read_page",
    description: "Read the current text of one page of cclsve.org, for example 'events' for meetings and tabling or 'elections' for elected representatives.",
    inputSchema: {
      type: "object",
      properties: {
        page: { type: "string", enum: pages, description: "The page to read" }
      },
      required: ["page"]
    },
    annotations: { readOnlyHint: true },
    execute: async function (input) {
      if (pages.indexOf(input.page) === -1) throw new Error("Unknown page: " + input.page);
      var html = await load(input.page === "home" ? "/" : "/" + input.page);
      var body = new DOMParser().parseFromString(html, "text/html").body;
      body.querySelectorAll("script, .page-header, .page-footer").forEach(function (element) {
        element.remove();
      });
      return text(body.textContent.replace(/[ \t]+/g, " ").replace(/\s*\n\s*/g, "\n").trim());
    }
  });
})();
