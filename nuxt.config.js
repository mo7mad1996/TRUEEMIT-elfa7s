const { networkInterfaces } = require("os");

const nets = networkInterfaces();
const dev = process.env.NODE_ENV == "development";

// first real LAN IPv4: skip loopback and 169.254.* APIPA/link-local
// (unreachable from phones) so the server bind, axios baseURL and QR all
// point at an address other devices on the Wi-Fi can actually open.
const IP =
  Object.values(nets)
    .flat()
    .find((el) => el.family == "IPv4" && !el.internal && !el.address.startsWith("169.254."))
    ?.address || "127.0.0.1";
const port = 3000;

// the git branch this install belongs to. it is the self-update source
// (components/layout/header.vue) and the root folder of every file uploaded
// to the external api (plugins/upload.js). change it on each shop branch.
const BRANCH = "thiqah";

module.exports = {
  server: {
    port,
    host: IP,
  },
  dev,
  telemetry: false,

  // exposed to the client as process.env.BRANCH
  env: {
    BRANCH,
  },

  router: {
    middleware: ["valdation", "auth"],
  },

  // Global page headers: https://go.nuxtjs.dev/config-head
  head: {
    titleTemplate: "%s",
    htmlAttrs: {
      lang: "en",
    },
    meta: [
      { charset: "utf-8" },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1,  user-scalable=off",
      },
      { hid: "description", name: "description", content: "" },
      { name: "format-detection", content: "telephone=no" },
    ],
    link: [{ rel: "icon", type: "image/x-icon", href: "/favicon.ico" }],
  },

  // Global CSS: https://go.nuxtjs.dev/config-css
  css: [
    "~/assets/scss/tailwind.css",
    "@fortawesome/fontawesome-svg-core/styles.css",
    "~/assets/scss/reset.scss",
    "~/assets/scss/globals.scss",
  ],

  // Plugins to run before rendering page: https://go.nuxtjs.dev/config-plugins
  plugins: [
    { src: "~/plugins/apex-chart.js", mode: "client" },
    { src: "~/plugins/particles.js", mode: "client" },
    { src: "~/plugins/barcode.js", mode: "client" },
    { src: "~/plugins/v-click-outside.js", mode: "client" },
    { src: "~/plugins/fontawesome.js" },
    { src: "~/plugins/filter.js" },
    { src: "~/plugins/view-job.js" },
    { src: "~/plugins/service-fields.js" },
    { src: "~/plugins/check_max_lines.js" },
    { src: "~/plugins/shop.js" },
    { src: "~/plugins/inputs.js" },
    { src: "~/plugins/nltobr.js" },
    { src: "~/plugins/upload.js" },
  ],

  // Auto import components: https://go.nuxtjs.dev/config-components
  components: true,

  // Modules for dev and build (recommended): https://go.nuxtjs.dev/config-modules
  buildModules: ["@nuxtjs/google-fonts", "@nuxtjs/moment"],

  // Modules: https://go.nuxtjs.dev/config-modules
  modules: [
    // socket.io
    "nuxt-socket-io",
    // https://go.nuxtjs.dev/axios
    "@nuxtjs/axios",

    "@nuxtjs/auth-next",

    "@nuxtjs/tailwindcss",
  ],

  // Axios module configuration: https://go.nuxtjs.dev/config-axios
  axios: {
    // Workaround to avoid enforcing hard-coded localhost:3000: https://github.com/nuxt-community/axios-module/issues/308
    baseURL: `http://${IP}:${dev ? 3000 : port}/api`,
  },
  io: {
    // module options
    sockets: [{ name: "home" }],
  },
  googleFonts: {
    download: true,
    families: {
      Alexandria: true,
    },
  },
  moment: {
    defaultLocale: "ar",
    locales: ["ar"],
  },

  auth: {
    redirect: {
      login: "/login",
      logout: "/login",
    },
    strategies: {
      local: {
        token: {
          property: "token",
          global: true,
          type: "",
        },
        endpoints: {
          login: { url: "/users/login", method: "post", propertyName: "token" },
          user: { url: "/users/user", method: "get" },
          logout: false,
        },
      },
    },
  },

  // @nuxtjs/tailwindcss@4 injects a v2-era `purge` key into the merged
  // config; drop it so tailwind v3 uses our `content` without warning
  hooks: {
    "tailwindcss:config"(tailwindConfig) {
      delete tailwindConfig.purge;
    },
  },

  // Build Configuration: https://go.nuxtjs.dev/config-build
  build: {},
};
