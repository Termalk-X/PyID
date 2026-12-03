
const pluginId = "dev.pyid.syntax";

let editorLanguages = null;
let registered = false;

function createPyIDLanguage(StreamLanguage) {
  return StreamLanguage.define({
    token(stream) {
      if (stream.eatSpace()) return null;

      if (stream.match("#")) {
        stream.skipToEnd();
        return "comment";
      }

      if (stream.match(/"(?:[^"\\]|\\.)*"?/)) {
        return "string";
      }

      if (stream.match(/'(?:[^'\\]|\\.)*'?/)) {
        return "string";
      }

      if (stream.match(/\b\d+(\.\d+)?\b/)) {
        return "number";
      }

      if (stream.match(/\b(benar|salah|kosong)\b/)) {
        return "atom";
      }

      if (stream.match(
        /\b(fungsi|kelas|tetapkan|tetap|jika|kalauTidakJika|kalauTidak|selama|untuk|dalam|kembalikan|hentikan|lanjutkan)\b/
      )) {
        return "keyword";
      }

      if (stream.match(/\b(dan|atau|bukan)\b/)) {
        return "operator";
      }

      if (stream.match(/\b(cetak|jangkauan)\b/)) {
        return "builtin";
      }

      if (stream.match(
        /==|!=|>=|<=|\+=|-=|\*=|\/=|[=+*/<>%-]/
      )) {
        return "operator";
      }

      if (stream.match(/[a-zA-Z_][a-zA-Z0-9_]*/)) {
        return "variable";
      }

      stream.next();
      return null;
    }
  });
}

class PyIDPlugin {
  async init() {
    console.log("[PyID] Initializing...");

    try {
      if (!window.acode) {
        throw new Error("Acode API tidak tersedia");
      }

      editorLanguages = acode.require("editorLanguages");

      if (!editorLanguages?.register) {
        throw new Error("editorLanguages.register tidak tersedia");
      }

      const languageModule = acode.require("@codemirror/language");
      const StreamLanguage = languageModule?.StreamLanguage;

      if (!StreamLanguage?.define) {
        throw new Error("StreamLanguage.define tidak tersedia");
      }

      if (editorLanguages.get?.("pyid")) {
        console.log("[PyID] Mode sudah terdaftar.");
        return;
      }

      editorLanguages.register(
        "pyid",
        ["pyid"],
        "PyID",
        () => createPyIDLanguage(StreamLanguage)
      );

      registered = true;

      console.log("[PyID] Language registered successfully!");

    } catch (error) {
      console.error("[PyID] Initialization failed:", error);
      console.error("[PyID] Error details:", error?.stack || error);
    }
  }

  destroy() {
    try {
      if (registered && editorLanguages) {
        editorLanguages.unregister("pyid");
        registered = false;
      }

      editorLanguages = null;

      console.log("[PyID] Plugin unloaded.");

    } catch (error) {
      console.error("[PyID] Unload failed:", error);
    }
  }
}

const plugin = new PyIDPlugin();

if (window.acode) {
  acode.setPluginInit(
    pluginId,
    async (baseUrl, $page, options) => {
      await plugin.init(baseUrl, $page, options);
    }
  );

  acode.setPluginUnmount(
    pluginId,
    () => plugin.destroy()
  );
}
