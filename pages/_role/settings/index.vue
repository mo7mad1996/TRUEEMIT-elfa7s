<template>
  <div class="container">
    <!-- every form lives in its own tab. v-show (not v-if) keeps unsaved
         edits when switching tabs -->
    <nav v-if="tabs.length > 1" class="settings-tabs" role="tablist">
      <button
        v-for="t in tabs"
        :key="t.key"
        type="button"
        role="tab"
        :aria-selected="tab === t.key ? 'true' : 'false'"
        :class="['settings-tab', { active: tab === t.key }]"
        @click="tab = t.key"
      >
        <font-awesome-icon :icon="t.icon" />
        {{ t.label }}
      </button>
    </nav>

    <!-- tab: shop (manager) -->
    <section v-if="isManager" v-show="tab === 'shop'">
      <h3>المؤسسة</h3>

      <form class="simple_form" @submit.prevent="update__shop">
        <label
          class="form-input flex flex-col gap-2 group cursor-pointer"
          v-if="['manager'].includes($auth.user.job)"
        >
          <h3 class="m-0">
            <font-awesome-icon icon="fa-solid fa-font-awesome" />
            اللوجو والشعار
          </h3>
          <div class="d-flex">
            <div class="relative rounded-lg border border-dashed p-1 shadow">
              <img
                class="h-20 bg-neutral-200 w-auto rounded-lg"
                :src="
                  new_logo ||
                  shop.logo ||
                  $auth.user.logo ||
                  $shop.logo ||
                  '/logo/trueemit.png'
                "
              />

              <button
                class="absolute top-0 left-0 rounded-full bg-red-50 text-red-700 flex items-center justify-center p-2"
                @click.prevent="clearFile"
                v-if="new_logo"
                title="حذف"
              >
                <font-awesome-icon :icon="['fas', 'xmark']" />
              </button>
              <input
                type="file"
                ref="file"
                class="hidden"
                @change="preview"
                accept="image/*"
              />
              <label
                class="w-full bg-neutral-50/80 absolute bottom-0 left-0 hidden group-hover:flex items-center justify-center p-2"
                title="تعديل"
              >
                <font-awesome-icon :icon="['fas', 'camera']" />
              </label>
            </div>
          </div>
        </label>

        <div class="form-input">
          <label>
            <font-awesome-icon :icon="['fas', 'link']" />
            رابط اللوجو
          </label>
          <input
            v-model="shop.logo"
            dir="ltr"
            placeholder="https://example.com/logo.png"
          />
          <small class="text-xs text-neutral-400 px-2">
            الصق رابط الصوره أو اختر ملف من الأعلى (الملف المرفوع يستبدل الرابط)
          </small>
        </div>

        <div class="form-input">
          <label>
            <font-awesome-icon icon="fa-solid fa-store" />
            اسم المؤسسه
          </label>
          <input v-model="shop.name" />
        </div>

        <div class="form-input">
          <label>
            <font-awesome-icon icon="fa-solid fa-phone" />
            أرقام الهواتف
          </label>
          <input v-model="shop.phone" />
        </div>
        <div class="form-input">
          <label>
            <font-awesome-icon :icon="['fas', 'building-shield']" />
            سجل تجاري
          </label>
          <input v-model="shop.cr" />
        </div>
        <div class="form-input">
          <label>
            <font-awesome-icon :icon="['fas', 'map-location-dot']" />
            العنوان
          </label>
          <input v-model="shop.address" />
        </div>
        <div class="form-input">
          <label>
            <font-awesome-icon :icon="['fas', 'globe']" />
            الموقع الإلكتروني
          </label>
          <input v-model="shop.website_url" />
        </div>
        <div class="form-input">
          <label>
            <font-awesome-icon :icon="['fab', 'twitter']" />
            تويتر | X
          </label>
          <input v-model="shop.twitter" />
        </div>
        <div class="form-input">
          <label>
            <font-awesome-icon :icon="['fab', 'tiktok']" />
            تيك توك
          </label>
          <input v-model="shop.tiktok" />
        </div>
        <button type="submit" class="btn" :disabled="shop.loading">
          <Loader v-if="shop.loading" />
          <span v-else>تعديل</span>
        </button>
      </form>
    </section>

    <!-- tab: account (everybody) -->
    <section v-show="tab === 'account'">
      <h3>المستخدم</h3>

      <form class="simple_form" @submit.prevent="update_user">
        <label
          class="form-input flex flex-col gap-2 group cursor-pointer"
          v-if="['exclusive'].includes($auth.user.job)"
        >
          <h3 class="m-0">
            <font-awesome-icon icon="fa-solid fa-font-awesome" />
            اللوجو والشعار
          </h3>
          <div class="d-flex">
            <div class="relative rounded-lg border border-dashed p-1 shadow">
              <img
                class="h-20 bg-neutral-200 w-auto rounded-lg"
                :src="
                  new_logo || $auth.user.logo || $shop.logo || '~/trueemit.png'
                "
              />

              <button
                class="absolute top-0 left-0 rounded-full bg-red-50 text-red-700 flex items-center justify-center p-2"
                @click.prevent="new_logo = ''"
                v-if="new_logo"
                title="حذف"
              >
                <font-awesome-icon :icon="['fas', 'xmark']" />
              </button>
              <input
                type="file"
                ref="file"
                class="hidden"
                @change="preview"
                accept="image/*"
              />
              <label
                class="w-full bg-neutral-50/80 absolute bottom-0 left-0 hidden group-hover:flex items-center justify-center p-2"
                title="تعديل"
              >
                <font-awesome-icon :icon="['fas', 'camera']" />
              </label>
            </div>
          </div>
        </label>

        <div class="form-input">
          <label>
            <font-awesome-icon icon="fa-solid fa-user" />
            الاسم
          </label>
          <input v-model="user.name" />
        </div>
        <div class="form-input">
          <label>
            <font-awesome-icon icon="fa-solid fa-id-card-clip" />
            رقم المستخدم
          </label>
          <input v-model="user.user_id" />
        </div>
        <div class="form-input">
          <label>
            <font-awesome-icon icon="fa-solid fa-lock" />
            كلمة المرور الجديده
          </label>
          <input v-model="user.new_pass" type="password" />
        </div>

        <div class="form-input" v-if="['exclusive'].includes($auth.user.job)">
          <label>
            <font-awesome-icon icon="fa-solid fa-key" />
            مفتاح الـ API
          </label>
          <input v-model="user.api_key" />
        </div>

        <button type="submit" class="btn" :disabled="user.loading">
          <Loader v-if="user.loading" />
          <template v-else>
            <font-awesome-icon icon="fa-solid fa-save" />
            <span>حفظ</span>
          </template>
        </button>
      </form>
    </section>

    <!-- tab: sections (exclusive) — saved with the same request as the account -->
    <section v-if="isExclusive" v-show="tab === 'sections'">
      <h3>الاقسام</h3>

      <!-- no data -->
      <div
        v-if="!user.sections.length"
        class="py-12 text-center text-gray-400 flex gap-4 justify-center flex-col"
      >
        <font-awesome-icon
          icon="fa-solid fa-folder-open"
          class="text-3xl"
        />

        <span class="text-xs"> ما من اقسام </span>
      </div>

      <!-- section data -->
      <main class="grid md:grid-cols-3 gap-4">
        <div
          v-for="(section, n) in user.sections"
          :key="n"
          class="shadow p-4 rounded bg-white flex flex-col gap-2 relative group/section"
        >
          <!-- title -->
          <button
            @click="
              user.sections = user.sections.filter((i, a) => {
                return n != a;
              })
            "
            type="button"
            class="absolute left-1 top-1 rounded bg-red-100 p-1 aspect-square group-hover/section:grid place-content-center hidden cursor-pointer"
          >
            <font-awesome-icon
              icon="fa-solid fa-close"
              class="text-red-600"
            />
          </button>

          <input
            v-model="section.title"
            class="px-4 py-2 border rounded-md !outline-none block w-full"
            placeholder="اسم القسم."
          />

          <input
            v-model="section.title_en"
            class="px-4 py-2 border rounded-md !outline-none block w-full"
            placeholder="اسم القسم (EN)."
          />

          <!-- list -->
          <div class="flex-1 max-h-96 overflow-auto">
            <ul
              class="text-slate-400 flex items-center justify-between group hover:bg-neutral-50 p-2"
              v-for="(item, n) in section.items"
            >
              <li class="flex flex-col gap-2 border-r pr-4">
                <div>
                  {{ item?.name }}
                </div>

                <div>
                  {{ item?.name_en }}
                </div>
              </li>

              <button
                @click="
                  section.items = section.items.filter((i, a) => {
                    return n != a;
                  })
                "
                type="button"
                class="rounded bg-red-100 p-1 aspect-square group-hover:grid place-content-center hidden cursor-pointer"
              >
                <font-awesome-icon
                  icon="fa-solid fa-close"
                  class="text-red-600"
                />
              </button>
            </ul>
          </div>

          <!-- add list item -->
          <form
            class="flex gap-2 border-t pt-2"
            @submit.prevent.stop="
              section.items = [
                ...section.items,
                { name: section.append, name_en: section.append_en },
              ];
              section.append = '';
              section.append_en = '';
            "
          >
            <div class="flex-1">
              <input
                placeholder="اسم العنصر..."
                v-model="section.append"
                class="px-4 py-2 border rounded-md !outline-none block w-full"
              />
              <input
                placeholder="اسم العنصر... (EN)"
                v-model="section.append_en"
                class="px-4 py-2 border rounded-md !outline-none block w-full mt-2"
              />
            </div>
            <button class="btn !bg-transparent !text-blue-700">
              <font-awesome-icon icon="fa-solid fa-plus" />
            </button>
          </form>
        </div>
      </main>

      <!-- add a new section -->
      <button
        class="w-full border border-blue-600 rounded py-3 mt-6 text-blue-600 hover:bg-blue-600 hover:text-white"
        type="button"
        @click="
          user.sections = [
            ...user.sections,
            { title: '', items: [], append: '' },
          ]
        "
      >
        <font-awesome-icon
          icon="fa-solid fa-file-circle-plus"
          class="mx-2"
        />

        أضف قسم
      </button>

      <!-- no outer <form> here: each section has its own "add item" form -->
      <button
        type="button"
        class="btn save-btn mt-6"
        :disabled="user.loading"
        @click="update_user"
      >
        <Loader v-if="user.loading" />
        <template v-else>
          <font-awesome-icon icon="fa-solid fa-save" />
          <span>حفظ الاقسام</span>
        </template>
      </button>
    </section>

    <!-- confirm password modal -->
    <div
      v-if="pwd.show"
      class="overlay grid place-items-center"
      style="z-index: 60"
      @click="cancelPassword"
    >
      <form
        class="bg-white rounded-xl p-6 w-[90%] max-w-sm shadow-lg flex flex-col gap-4"
        @click.stop
        @submit.prevent="confirmPassword"
      >
        <h3 class="text-center m-0">
          <font-awesome-icon icon="fa-solid fa-lock" />
          تأكيد كلمة المرور
        </h3>

        <div class="flex flex-col gap-2">
          <label class="flex items-center gap-2 text-sm text-neutral-500">
            <font-awesome-icon icon="fa-solid fa-lock" />
            كلمة المرور الحاليه
          </label>
          <input
            ref="pwdInput"
            v-model="pwd.value"
            type="password"
            autocomplete="current-password"
            placeholder="••••••••"
            @keyup.esc="cancelPassword"
            class="w-full border border-neutral-300 rounded-lg px-3 py-2 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <div class="flex gap-2">
          <button type="submit" class="btn flex-1">تأكيد</button>
          <button
            type="button"
            class="btn flex-1 !bg-neutral-200 !text-neutral-700 !border-neutral-200"
            @click="cancelPassword"
          >
            إلغاء
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script>
import { mapActions } from "vuex";

export default {
  data() {
    return {
      new_logo: "",
      new_logo_file: null,
      user: { ...this.$auth.user, new_pass: "", loading: false },
      shop: { ...this.$shop, loading: false },
      pwd: { show: false, value: "", resolve: null },
      // the open tab — the manager starts on the shop, everyone else on the account
      tab: this.$auth.user.job == "manager" ? "shop" : "account",
    };
  },
  computed: {
    isManager() {
      return this.$auth.user.job == "manager";
    },
    isExclusive() {
      return this.$auth.user.job == "exclusive";
    },
    // only the tabs this user has a form for
    tabs() {
      return [
        this.isManager && { key: "shop", label: "المؤسسة", icon: ["fas", "building"] },
        { key: "account", label: "الحساب", icon: ["fas", "user"] },
        this.isExclusive && { key: "sections", label: "الاقسام", icon: ["fas", "folder-open"] },
      ].filter(Boolean);
    },
  },
  head: () => ({
    title: "الإعدادات",
  }),
  methods: {
    ...mapActions({
      setAlert: "alert/add",
    }),
    askPassword() {
      return new Promise((resolve) => {
        this.pwd.value = "";
        this.pwd.resolve = resolve;
        this.pwd.show = true;
        this.$nextTick(
          () => this.$refs.pwdInput && this.$refs.pwdInput.focus(),
        );
      });
    },
    confirmPassword() {
      const resolve = this.pwd.resolve;
      this.pwd.show = false;
      this.pwd.resolve = null;
      if (resolve) resolve(this.pwd.value);
    },
    cancelPassword() {
      const resolve = this.pwd.resolve;
      this.pwd.show = false;
      this.pwd.resolve = null;
      if (resolve) resolve(null);
    },
    async check_pass() {
      const pass = await this.askPassword();
      if (pass === null) return false; // cancelled
      return this.$axios.$post("/users/check_pass", {
        password: pass || "",
        _id: this.user._id,
      });
    },
    async update_user() {
      try {
        const ok = await this.check_pass();
        if (!ok) return this.setAlert({ text: "كلمة المرور خطأ", error: true });

        // if user has logo — upload it to {branch}/branch-logos and store the url
        if (["exclusive"].includes(this.$auth.user.job))
          if (this.new_logo) {
            const logo = await this.uploadLogo();
            this.user.logo = logo;
            this.$auth.user.logo = logo;
          }

        // update user
        this.user.loading = true;
        await this.$axios.$post("/users/update", this.user);
        this.user.new_pass = "";

        this.setAlert({ text: "تم تعديل البيانات" });
      } catch (err) {
        this.setAlert({
          error: true,
          text: (err.response?.data?.codeName || err.message) + " خطأ ",
        });
        console.error(err.message);
      } finally {
        this.user.loading = false;
      }
    },
    async update__shop() {
      try {
        this.shop.loading = true;
        const ok = await this.check_pass();
        if (!ok) return this.setAlert({ text: "كلمة المرور خطأ", error: true });

        // upload the new logo to {branch}/branch-logos and store its url
        if (this.new_logo) this.shop.logo = await this.uploadLogo();

        await this.$axios.$post("/trueemit/update_client", this.shop);
        await this.$shop.refresh();

        this.setAlert({ text: "تم تعديل البيانات" });
      } catch (err) {
        console.error(err);
      } finally {
        this.shop.loading = false;
      }
    },
    // upload the chosen logo to {branch}/branch-logos (plugins/upload.js). if the
    // external api can't be reached, fall back to keeping the base64 data url
    // inline on the document, as before, so saving never fails over a logo
    async uploadLogo() {
      if (!this.new_logo_file) return this.new_logo;
      try {
        const { url } = await this.$upload(this.new_logo_file, { logo: true });
        if (url) return url;
      } catch (err) {
        console.error("logo upload failed, keeping it inline:", err);
      }
      return this.new_logo;
    },
    // read the chosen logo as a base64 data url for the preview
    preview() {
      const [file] = this.$refs.file.files;
      if (!file) return;
      this.new_logo_file = file;
      const reader = new FileReader();
      reader.onload = () => {
        this.new_logo = reader.result;
      };
      reader.readAsDataURL(file);
    },
    clearFile() {
      this.new_logo = "";
      this.new_logo_file = null;
      if (this.$refs.file) this.$refs.file.value = "";
    },
  },
};
</script>

<style lang="scss" scoped>
.settings-tabs {
  display: flex;
  gap: 0.5em;
  margin: 1em 0 0;
  overflow-x: auto;
  border-bottom: 1px solid #d4dbe3;
}

.settings-tab {
  display: inline-flex;
  align-items: center;
  gap: 0.5em;
  padding: 0.7em 1.2em;
  border: none;
  border-bottom: 3px solid transparent;
  margin-bottom: -1px;
  background: none;
  color: #5b6b7a;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;

  &:hover {
    color: #1f2d3a;
  }

  &.active {
    color: #3c5ab4;
    border-bottom-color: #3c5ab4;
  }
}

.save-btn {
  width: 100%;
}

section {
  margin: 1em 0;
  padding: 1em;
  border-radius: 0.4em;
  @apply bg-neutral-50 shadow;

  h3 {
    @apply mb-8 ps-1 opacity-60 border-s font-bold;
  }

  img {
    width: 100px;
  }

  .form-input {
    margin-bottom: 1.2em;

    > label {
      margin-bottom: 0.8em;
      display: flex;
      gap: 0.5em;
      padding: 0 0.5em;

      @apply items-center;
    }
  }
  .d-flex {
    display: flex;
    gap: 2em;
    justify-content: center;
    align-items: center;

    > .btn {
      opacity: 0;
      color: white;
      transition: 0.3s;
    }

    &:hover .btn {
      opacity: 1;
    }
  }

  [type="submit"] {
    width: 100%;
  }

  [type="file"] {
    opacity: 0;
    user-select: none;
    width: 0;
    height: 0;
    position: absolute;
    pointer-events: none;
  }
}

hr {
  margin: 1em;
  border-radius: 4px;
  border: 1px solid #738fa6;
}
</style>
