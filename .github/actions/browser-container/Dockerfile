# syntax=docker/dockerfile:1
# The Microsoft Playwright image without the parts that CI does not use: Node.js (the runner's copy is
# mounted) and the headed Chromium. The fonts and system libraries are copied, never reinstalled, so
# pages keep the same layout. The files are split into several layers, because Docker downloads layers
# in parallel.
ARG MICROSOFT_IMAGE
FROM ${MICROSOFT_IMAGE} AS source
RUN rm -rf /usr/bin/node /usr/bin/npm /usr/bin/npx /usr/bin/corepack /usr/include/node \
    /usr/lib/node_modules /ms-playwright-agent
RUN mkdir -p /layers/large/usr/lib/x86_64-linux-gnu /layers/libraries/usr/lib /layers/shared/usr \
    /layers/chromium /layers/firefox /layers/webkit
RUN mv /ms-playwright/chromium_headless_shell-* /ms-playwright/ffmpeg-* /layers/chromium/ \
  && mv /ms-playwright/firefox-* /layers/firefox/ \
  && mv /ms-playwright/webkit-* /layers/webkit/ \
  && rm -rf /ms-playwright/* /ms-playwright/.links

FROM source AS split
RUN cp -a --reflink=auto /usr/lib/x86_64-linux-gnu /layers/libraries/usr/lib/ \
  && cd /layers/libraries/usr/lib/x86_64-linux-gnu \
  && find . -maxdepth 1 -type f -size +12M -exec mv -t /layers/large/usr/lib/x86_64-linux-gnu {} + \
  && cp -a /usr/share /layers/shared/usr/

FROM scratch AS system
ENV LANG=C.UTF-8 LC_ALL=C.UTF-8 PLAYWRIGHT_BROWSERS_PATH=/ms-playwright
COPY --from=split --exclude=layers --exclude=usr/lib/x86_64-linux-gnu --exclude=usr/share / /
COPY --from=split /layers/libraries /
COPY --from=split /layers/large /
COPY --from=split /layers/shared /
CMD ["/bin/bash"]

FROM system
COPY --from=source /layers/chromium /ms-playwright
COPY --from=source /layers/firefox /ms-playwright
COPY --from=source /layers/webkit /ms-playwright
