<template>
  <!-- App download banner — brand-teal card with app copy + store badges on one
       side and a phone screenshot on the other. Ported 1:1 from the reference
       SCSS component: same #1fb9b3 card (= bg-primary), same radii/paddings, and
       the SAME breakpoints as the original (599 / 959 / 1279px) expressed as
       Tailwind arbitrary variants. Logical utilities keep it correct in RTL/LTR. -->
  <section class="bg-primary/10 py-10 min-[600px]:py-16 min-[960px]:py-[100px]" aria-label="app-download">
    <div class="mx-auto max-w-container px-4 md:px-8">
      <div
        class="relative flex flex-col items-center gap-0 overflow-hidden rounded-xl bg-primary px-4 pt-7
               min-[600px]:rounded-card min-[600px]:px-6 min-[600px]:pt-9
               min-[960px]:flex-row min-[960px]:items-end min-[960px]:justify-between min-[960px]:gap-6 min-[960px]:px-12 min-[960px]:pt-6
               min-[1280px]:gap-10 min-[1280px]:px-[90px]"
      >
        <!-- Decorative blobs — behind the phone (logical end); rotate 8.08deg like the source -->
        <div
          aria-hidden="true"
          class="pointer-events-none absolute -top-1 end-[78px] h-[303px] w-[403px]"
        >
          <svg viewBox="0 0 370.89 252.891" fill="none" xmlns="http://www.w3.org/2000/svg" class="h-full w-full rotate-[8.08deg] overflow-visible">
            <path
              d="M8.06184 134.424C22.3383 108.25 51.2422 88.2691 58.4389 85.0557C105.013 64.1982 147.784 24.5279 195.06 7.58479C242.336 -9.35833 296.399 -1.29574 348.122 66.7104C375.855 103.226 377.845 139.683 356.313 162.059C275.921 245.782 180.491 273.124 79.7366 237.836C59.8432 230.883 39.6572 221.419 19.4128 202.547C-5.39545 179.528 -3.17207 155.107 8.06184 134.424Z"
              fill="white"
              fill-opacity="0.12"
            />
          </svg>
        </div>
        <div
          aria-hidden="true"
          class="pointer-events-none absolute top-[58px] end-[62px] h-[293px] w-[404px]"
        >
          <svg viewBox="0 0 373.84 242.895" fill="none" xmlns="http://www.w3.org/2000/svg" class="h-full w-full rotate-[8.08deg] overflow-visible">
            <path
              d="M12.8892 99.3841C31.0275 75.7251 62.6233 60.3614 70.2297 58.2583C119.437 44.7055 167.767 11.9918 217.092 2.46981C266.416 -7.0522 318.608 9.07097 359.39 84.1372C381.273 124.445 377.645 160.781 352.953 179.591C260.623 250.101 162.15 262.66 67.9477 212.48C49.3413 202.549 30.7934 190.165 13.7083 168.433C-7.29703 141.912 -1.38745 118.078 12.8892 99.3841Z"
              fill="white"
              fill-opacity="0.1"
            />
          </svg>
        </div>

        <!-- Copy + store badges -->
        <div
          class="relative z-[1] flex w-full flex-col items-center justify-center pb-9 pt-7 text-center
                 min-[960px]:w-auto min-[960px]:max-w-[632px] min-[960px]:flex-1 min-[960px]:items-end min-[960px]:self-center min-[960px]:pb-8 min-[960px]:pt-0 min-[960px]:text-end"
        >
          <p
            class="font-bold leading-[1.87] text-white
                   text-[1.125rem] min-[600px]:text-[1.375rem] min-[960px]:text-[1.625rem] min-[1280px]:text-[2rem]"
          >
            {{ t("home.download.text") }}
          </p>

          <div class="flex items-center pt-5" dir="ltr">
            <a
              href="#"
              class="relative z-[2] flex shrink-0 px-4 transition-opacity hover:opacity-85"
              :aria-label="t('home.download.googlePlay')"
            >
              <NuxtImg
                src="/images/download/playstore-badge.svg"
                :alt="t('home.download.googlePlay')"
                width="176"
                height="52"
                loading="lazy"
                class="block h-[42px] w-auto object-contain min-[600px]:h-[52px]"
              />
            </a>
            <a
              href="#"
              class="relative z-[1] flex shrink-0 transition-opacity hover:opacity-85"
              :aria-label="t('home.download.appStore')"
            >
              <NuxtImg
                src="/images/download/appstore-badge.svg"
                :alt="t('home.download.appStore')"
                width="160"
                height="53"
                loading="lazy"
                class="block h-[42px] w-auto object-contain min-[600px]:h-[52px]"
              />
            </a>
          </div>
        </div>

        <!-- Phone screenshot -->
        <div class="relative z-[1] flex shrink-0 items-end justify-center self-end">
          <NuxtImg
            src="/images/download/app-screen.svg"
            :alt="t('home.download.imageAlt')"
            width="286"
            height="387"
            loading="lazy"
            class="block h-auto w-[174px] shrink-0 min-[600px]:w-[218px] min-[960px]:w-[286px]"
          />
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
const { t } = useI18n();
</script>
