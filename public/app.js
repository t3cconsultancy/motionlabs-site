/* MotionLabs front end: hash router, no build step. */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const isU = (n) => /^https?:/.test(n || '');
const isImgU = (n) => /\.(jpe?g|png|webp|gif)(\?|$)/i.test(n || '') || /^upi:/.test(n || '');
// Media keys: a URL, a built-in clip number, or an admin upload (up:<id> video with poster, upi:<id> image only).
const P = (n) => (isU(n) ? n : /^upi?:/.test(n) ? `/uploads/${n.split(':')[1]}.jpg` : `/media/p/${n}.jpg`);
const V = (n) => (isU(n) ? n : /^up:/.test(n) ? `/uploads/${n.slice(3)}.mp4` : `/media/v/${n}.mp4`);
// Thumbnail: real video results have no poster file, so show the first frame.
const thumb = (n, image) => (isU(n) && !image && !isImgU(n) ? `<video src="${esc(n)}#t=0.1" muted playsinline preload="metadata"></video>` : `<img src="${esc(P(n))}" alt="" loading="lazy">`);
const S = { me: null, cat: null, poll: null };
// Motion Labs logo (from motionlabs.agency): full wordmark and the flask mark on its own.
const FLASK_D = 'M 10.401 14.407 C 8.728 9.023 8.582 9.861 9.946 4.142 C 10.146 4.198 10.346 4.048 10.401 3.844 C 10.456 3.639 10.328 3.434 10.11 3.378 L 6.364 2.428 C 6.164 2.39 5.964 2.539 5.909 2.744 C 5.855 2.949 5.982 3.154 6.2 3.21 C 4.836 8.911 5 8.128 1.108 12.078 C -0.274 13.494 -0.674 15.748 1.745 16.344 L 7.91 17.891 C 10.31 18.487 11.056 16.549 10.383 14.388 Z M 9.655 17.09 C 9.255 17.499 8.582 17.444 8.055 17.332 L 1.89 15.785 C 1.381 15.655 0.836 15.394 0.654 14.817 C 0.417 14.016 0.999 13.047 1.545 12.507 C 2.272 11.743 3.054 11.016 3.782 10.252 C 4.273 9.768 4.745 9.246 5.109 8.631 C 5.491 7.998 5.746 7.327 5.964 6.619 C 6.273 5.539 6.528 4.421 6.782 3.341 L 9.383 3.993 C 9.128 5.073 8.855 6.21 8.637 7.309 C 8.492 8.035 8.401 8.743 8.455 9.488 C 8.51 10.196 8.692 10.867 8.873 11.538 C 9.183 12.544 9.528 13.568 9.837 14.575 C 10.074 15.301 10.219 16.475 9.655 17.071 Z M 6.425 9.322 C 6.37 9.527 6.152 9.658 5.97 9.62 C 5.77 9.565 5.643 9.341 5.679 9.155 C 5.716 8.968 5.952 8.819 6.134 8.857 C 6.352 8.912 6.461 9.136 6.425 9.322 Z M 7.516 5.764 C 7.461 5.969 7.243 6.099 7.061 6.062 C 6.861 6.006 6.734 5.783 6.77 5.596 C 6.825 5.391 7.043 5.261 7.225 5.298 C 7.443 5.354 7.552 5.578 7.516 5.764 Z M 8.061 1.274 C 8.28 1.33 8.389 1.554 8.352 1.74 C 8.316 1.926 8.08 2.075 7.898 2.038 C 7.716 2.001 7.57 1.758 7.607 1.572 C 7.661 1.367 7.88 1.237 8.061 1.274 Z M 8.607 4.572 C 8.571 4.739 8.407 4.832 8.261 4.795 C 8.116 4.758 8.007 4.59 8.043 4.441 C 8.08 4.274 8.243 4.18 8.389 4.218 C 8.552 4.255 8.643 4.423 8.607 4.572 Z M 9.534 0.007 C 9.698 0.044 9.789 0.212 9.753 0.361 C 9.716 0.51 9.553 0.622 9.407 0.585 C 9.243 0.547 9.153 0.38 9.189 0.231 C 9.225 0.082 9.389 -0.03 9.534 0.007 Z M 8.007 7.701 C 7.934 8.037 7.625 8.204 7.298 8.13 C 6.97 8.055 6.807 7.739 6.879 7.403 C 6.952 7.068 7.261 6.9 7.589 6.975 C 7.916 7.049 8.08 7.366 8.007 7.701 Z M 7.152 12.396 C 7.079 12.676 6.825 12.825 6.57 12.75 C 6.316 12.676 6.152 12.415 6.225 12.154 C 6.297 11.875 6.552 11.726 6.807 11.8 C 7.079 11.875 7.225 12.135 7.152 12.396 Z M 6.152 14.93 C 6.116 15.098 5.952 15.191 5.806 15.154 C 5.643 15.116 5.552 14.949 5.588 14.8 C 5.625 14.632 5.788 14.539 5.934 14.576 C 6.097 14.613 6.188 14.781 6.152 14.93 Z M 4.879 12.899 C 4.824 13.104 4.606 13.235 4.424 13.197 C 4.224 13.141 4.097 12.918 4.133 12.732 C 4.188 12.527 4.406 12.396 4.588 12.434 C 4.806 12.489 4.915 12.713 4.879 12.899 Z M 9.243 14.725 L 8.08 10.98 C 6.734 11.446 5.934 9.639 4.588 10.105 L 1.86 12.881 C 1.515 13.235 0.951 14.036 1.115 14.595 C 1.206 14.93 1.66 15.079 1.951 15.154 L 8.116 16.7 C 8.407 16.774 8.952 16.868 9.171 16.625 C 9.553 16.234 9.353 15.191 9.207 14.725 Z';
const WORD = (h = 22) => `<svg class="wm" viewBox="0 0 80.959 18" style="height:${h}px;width:auto" fill="currentColor" role="img" aria-label="Motion Labs"><g transform="translate(0 2.542)"><path d="M 5.783 14.479 C 5.728 14.479 5.674 14.461 5.601 14.423 C 5.528 14.386 5.492 14.293 5.474 14.163 L 2.564 2.053 C 2.564 1.96 2.51 1.923 2.455 1.923 C 2.382 1.923 2.364 1.979 2.364 2.072 L 1.982 12.97 C 1.982 13.343 2.019 13.622 2.164 13.809 C 2.291 13.995 2.51 14.125 2.837 14.181 L 3.091 14.219 C 3.255 14.219 3.346 14.312 3.346 14.461 C 3.346 14.61 3.255 14.684 3.055 14.684 L 0.291 14.684 C 0.091 14.684 0 14.61 0 14.461 C 0 14.312 0.091 14.237 0.255 14.219 L 0.509 14.181 C 0.837 14.125 1.073 14.014 1.2 13.809 C 1.328 13.622 1.382 13.343 1.4 12.97 L 1.782 1.755 C 1.782 1.476 1.764 1.289 1.673 1.196 C 1.582 1.103 1.382 1.028 1.091 0.972 L 0.655 0.898 C 0.491 0.861 0.4 0.786 0.4 0.656 C 0.4 0.525 0.491 0.432 0.691 0.432 L 3.001 0.432 C 3.401 0.432 3.637 0.637 3.728 1.028 L 6.056 10.884 C 6.074 10.977 6.128 11.014 6.183 11.014 C 6.237 11.014 6.274 10.977 6.292 10.884 L 8.729 0.935 C 8.802 0.6 9.02 0.432 9.347 0.432 L 11.62 0.432 C 11.82 0.432 11.911 0.507 11.911 0.656 C 11.911 0.805 11.82 0.861 11.657 0.898 L 11.22 0.972 C 10.947 1.028 10.766 1.103 10.675 1.196 C 10.584 1.289 10.547 1.476 10.566 1.755 L 10.947 13.38 C 10.947 13.66 11.002 13.846 11.075 13.939 C 11.147 14.032 11.329 14.107 11.602 14.163 L 12.038 14.237 C 12.202 14.274 12.293 14.349 12.293 14.479 C 12.293 14.61 12.202 14.703 12.002 14.703 L 8.511 14.703 C 8.311 14.703 8.22 14.628 8.22 14.479 C 8.22 14.33 8.311 14.274 8.474 14.237 L 8.911 14.163 C 9.183 14.107 9.365 14.032 9.456 13.939 C 9.547 13.846 9.584 13.66 9.565 13.38 L 9.238 2.072 C 9.238 1.979 9.202 1.923 9.147 1.923 C 9.093 1.923 9.038 1.96 9.02 2.034 L 6.092 14.163 C 6.074 14.293 6.019 14.386 5.965 14.423 C 5.91 14.461 5.856 14.479 5.801 14.479 Z M 15.721 14.839 C 15.068 14.792 14.503 14.528 14.008 14.025 C 13.511 13.54 13.157 12.881 12.9 12.078 C 12.646 11.275 12.56 10.373 12.628 9.406 C 12.693 8.439 12.899 7.577 13.261 6.819 C 13.622 6.06 14.081 5.477 14.639 5.051 C 15.197 4.624 15.792 4.441 16.427 4.488 C 17.061 4.533 17.645 4.799 18.14 5.302 C 18.634 5.805 18.991 6.446 19.247 7.249 C 19.503 8.052 19.587 8.935 19.522 9.902 C 19.456 10.869 19.249 11.75 18.889 12.508 C 18.529 13.267 18.085 13.87 17.529 14.278 C 16.972 14.686 16.357 14.886 15.705 14.839 L 15.723 14.839 Z M 15.756 14.338 C 17.098 14.435 17.858 12.92 18.07 9.798 C 18.283 6.675 17.718 5.084 16.394 4.989 C 15.07 4.894 14.292 6.407 14.081 9.511 C 13.87 12.614 14.432 14.243 15.757 14.338 Z M 24.877 14.666 C 24.677 14.666 24.586 14.591 24.586 14.442 C 24.586 14.293 24.677 14.237 24.841 14.2 L 25.077 14.163 C 25.404 14.107 25.605 14.032 25.695 13.92 C 25.786 13.809 25.823 13.622 25.823 13.343 L 25.823 6.711 C 25.823 6.468 25.786 6.319 25.714 6.226 C 25.641 6.133 25.514 6.077 25.332 6.059 L 24.932 6.003 C 24.768 6.003 24.677 5.909 24.677 5.779 C 24.677 5.649 24.786 5.593 24.986 5.556 C 25.386 5.481 25.714 5.388 25.95 5.239 C 26.186 5.09 26.441 4.922 26.659 4.699 C 26.768 4.587 26.877 4.512 26.95 4.512 C 27.059 4.512 27.132 4.587 27.132 4.754 L 27.132 13.324 C 27.132 13.604 27.168 13.79 27.241 13.92 C 27.314 14.032 27.459 14.107 27.678 14.144 L 28.169 14.2 C 28.314 14.219 28.387 14.293 28.387 14.423 C 28.387 14.554 28.296 14.666 28.096 14.666 Z M 26.496 2.724 C 26.223 2.724 26.005 2.631 25.805 2.426 C 25.623 2.221 25.532 1.979 25.532 1.68 C 25.532 1.382 25.623 1.122 25.805 0.935 C 25.986 0.749 26.223 0.656 26.496 0.656 C 26.768 0.656 26.987 0.749 27.168 0.935 C 27.35 1.122 27.441 1.382 27.441 1.68 C 27.441 1.979 27.35 2.239 27.168 2.426 C 26.987 2.631 26.768 2.724 26.496 2.724 Z M 24.272 4.885 C 24.272 5.071 24.162 5.164 23.962 5.164 L 22.708 5.164 C 22.526 5.164 22.435 5.257 22.435 5.444 L 22.435 9.71 L 22.468 13.231 L 22.468 13.324 C 22.468 13.604 22.506 13.79 22.58 13.92 C 22.655 14.032 22.804 14.107 23.028 14.144 L 23.531 14.2 C 23.682 14.219 23.757 14.293 23.757 14.423 L 23.757 14.459 C 23.741 14.567 23.655 14.656 23.486 14.664 C 23.477 14.666 23.468 14.666 23.459 14.666 L 20.156 14.666 C 19.951 14.666 19.858 14.591 19.858 14.442 C 19.858 14.293 19.951 14.237 20.118 14.2 L 20.362 14.163 C 20.696 14.107 20.902 14.032 20.996 13.92 C 21.089 13.809 21.126 13.622 21.126 13.343 L 21.126 9.71 L 21.127 9.71 L 21.127 5.388 C 21.127 5.239 21.055 5.146 20.891 5.146 L 20.327 5.146 C 20.127 5.146 20.018 5.071 20.018 4.903 C 20.018 4.736 20.073 4.699 20.2 4.624 C 20.618 4.326 20.964 3.991 21.218 3.655 C 21.473 3.301 21.709 2.836 21.891 2.221 C 21.982 1.941 22.091 1.811 22.218 1.811 C 22.346 1.811 22.437 1.923 22.437 2.128 L 22.437 4.326 C 22.437 4.512 22.528 4.605 22.709 4.605 L 23.964 4.605 C 24.164 4.605 24.273 4.699 24.273 4.885 Z M 31.815 14.839 C 31.162 14.792 30.596 14.528 30.102 14.025 C 29.605 13.54 29.251 12.881 28.994 12.078 C 28.738 11.275 28.654 10.373 28.721 9.406 C 28.789 8.439 28.992 7.577 29.354 6.819 C 29.716 6.06 30.174 5.477 30.733 5.051 C 31.291 4.624 31.886 4.441 32.52 4.488 C 33.155 4.533 33.739 4.799 34.233 5.302 C 34.728 5.805 35.084 6.446 35.341 7.249 C 35.597 8.052 35.681 8.935 35.615 9.902 C 35.55 10.869 35.343 11.75 34.983 12.508 C 34.621 13.267 34.179 13.87 33.622 14.278 C 33.066 14.686 32.451 14.886 31.798 14.839 L 31.817 14.839 Z M 31.849 14.338 C 33.191 14.435 33.951 12.92 34.164 9.798 C 34.377 6.675 33.811 5.084 32.488 4.989 C 31.164 4.894 30.385 6.407 30.174 9.511 C 29.963 12.614 30.525 14.243 31.851 14.338 Z M 36.243 14.666 C 36.043 14.666 35.952 14.591 35.952 14.442 C 35.952 14.293 36.043 14.237 36.206 14.2 L 36.443 14.163 C 36.716 14.107 36.897 14.032 36.97 13.92 C 37.061 13.809 37.097 13.622 37.097 13.343 L 37.097 6.711 C 37.097 6.468 37.061 6.319 36.988 6.226 C 36.916 6.133 36.788 6.077 36.606 6.059 L 36.206 6.003 C 36.043 6.003 35.952 5.909 35.952 5.779 C 35.952 5.649 36.061 5.593 36.261 5.556 C 36.661 5.481 36.97 5.388 37.17 5.239 C 37.388 5.09 37.607 4.922 37.843 4.699 C 37.952 4.587 38.061 4.512 38.134 4.512 C 38.243 4.512 38.316 4.587 38.316 4.754 L 38.316 5.649 C 38.316 5.76 38.352 5.835 38.443 5.872 C 38.534 5.909 38.625 5.872 38.716 5.76 C 39.225 5.257 39.68 4.922 40.08 4.736 C 40.48 4.549 40.88 4.456 41.316 4.456 C 41.753 4.456 42.353 4.661 42.698 5.071 C 43.044 5.481 43.226 6.096 43.226 6.897 L 43.226 13.324 C 43.226 13.604 43.262 13.79 43.353 13.902 C 43.444 14.014 43.608 14.088 43.88 14.125 L 44.299 14.181 C 44.444 14.2 44.517 14.293 44.517 14.423 C 44.517 14.554 44.444 14.647 44.281 14.647 L 41.044 14.647 C 40.862 14.647 40.771 14.573 40.771 14.423 C 40.771 14.274 40.844 14.219 40.989 14.181 L 41.262 14.144 C 41.535 14.107 41.716 14.032 41.789 13.902 C 41.88 13.79 41.916 13.585 41.916 13.306 L 41.916 7.102 C 41.916 6.45 41.807 6.003 41.571 5.742 C 41.335 5.481 41.007 5.351 40.589 5.351 C 40.171 5.351 39.807 5.481 39.48 5.723 C 39.152 5.965 38.898 6.282 38.698 6.692 C 38.498 7.102 38.407 7.53 38.407 8.033 L 38.407 13.324 C 38.407 13.604 38.443 13.79 38.534 13.92 C 38.625 14.032 38.789 14.107 39.061 14.144 L 39.589 14.2 C 39.734 14.219 39.807 14.293 39.807 14.423 C 39.807 14.554 39.716 14.666 39.516 14.666 Z M 49.427 14.666 C 49.227 14.666 49.136 14.591 49.136 14.442 C 49.136 14.293 49.227 14.237 49.391 14.2 L 49.827 14.125 C 50.1 14.07 50.282 13.995 50.354 13.902 C 50.445 13.809 50.482 13.622 50.482 13.343 L 50.482 1.718 C 50.482 1.438 50.445 1.252 50.354 1.159 C 50.263 1.066 50.1 0.991 49.827 0.935 L 49.391 0.861 C 49.227 0.823 49.136 0.749 49.136 0.619 C 49.136 0.488 49.227 0.395 49.427 0.395 L 52.955 0.395 C 53.155 0.395 53.246 0.469 53.246 0.637 C 53.246 0.805 53.173 0.823 53.028 0.861 L 52.5 0.935 C 52.227 0.972 52.046 1.047 51.973 1.159 C 51.882 1.271 51.846 1.457 51.846 1.736 L 51.846 12.803 C 51.846 13.268 51.973 13.622 52.246 13.827 C 52.5 14.032 52.846 14.144 53.246 14.144 C 53.646 14.144 53.846 14.088 54.155 13.958 C 54.464 13.827 54.755 13.604 55.01 13.25 C 55.264 12.896 55.464 12.393 55.592 11.722 L 55.846 10.399 C 55.883 10.232 55.974 10.139 56.137 10.139 C 56.301 10.139 56.392 10.25 56.374 10.474 L 56.137 14.181 C 56.119 14.479 55.955 14.628 55.646 14.628 L 49.409 14.628 Z M 71.524 14.79 C 71.009 14.722 70.612 14.681 70.121 14.327 C 69.831 14.122 69.576 14.178 69.358 14.476 C 69.23 14.625 69.139 14.718 69.067 14.755 C 68.994 14.792 68.939 14.83 68.867 14.83 C 68.721 14.83 68.667 14.736 68.721 14.55 C 68.776 14.252 68.812 13.861 68.83 13.376 C 68.849 12.892 68.867 12.277 68.867 11.476 L 68.867 1.993 C 68.867 1.751 68.83 1.602 68.758 1.509 C 68.685 1.416 68.558 1.36 68.376 1.341 L 67.976 1.285 C 67.83 1.267 67.757 1.174 67.757 1.043 C 67.757 0.913 67.83 0.838 67.976 0.801 C 68.339 0.727 68.63 0.633 68.885 0.522 C 69.121 0.41 69.34 0.317 69.503 0.205 C 69.703 0.075 69.867 0 69.958 0 C 70.049 0 70.176 0.112 70.176 0.317 L 70.176 5.198 C 70.176 5.31 70.212 5.365 70.303 5.403 C 70.394 5.44 70.485 5.403 70.576 5.291 C 71.122 4.713 71.74 4.415 72.395 4.415 C 73.049 4.415 73.504 4.62 73.959 5.012 C 74.413 5.421 74.777 5.962 75.031 6.688 C 75.286 7.396 75.432 8.235 75.432 9.203 C 75.432 10.172 75.268 11.271 74.922 12.11 C 74.595 12.948 74.14 13.619 73.558 14.084 C 72.995 14.55 72.34 14.792 71.613 14.792 L 71.524 14.792 Z M 71.596 14.345 C 72.324 14.345 72.906 13.917 73.342 13.041 C 73.778 12.166 74.015 10.992 74.015 9.52 C 74.015 8.048 73.815 7.135 73.433 6.427 C 73.051 5.719 72.506 5.365 71.796 5.365 C 71.087 5.365 70.978 5.552 70.651 5.924 C 70.323 6.297 70.16 6.8 70.16 7.471 L 70.16 12.445 C 70.16 13.041 70.287 13.507 70.56 13.842 C 70.814 14.178 71.176 14.334 71.571 14.347 L 71.596 14.347 Z M 77.841 14.669 C 77.546 14.619 77.29 14.561 76.968 14.463 C 76.693 14.381 76.426 14.274 76.17 14.144 C 76.066 14.062 76.001 13.945 76.012 13.796 L 76.108 11.581 C 76.123 11.357 76.221 11.253 76.384 11.264 C 76.548 11.275 76.612 11.392 76.654 11.601 C 76.808 12.546 77.037 13.198 77.321 13.572 C 77.606 13.928 77.976 14.142 78.428 14.174 C 78.881 14.206 79.11 14.073 79.383 13.794 C 79.64 13.512 79.794 13.114 79.83 12.594 C 79.867 12.074 79.752 11.599 79.509 11.171 C 79.247 10.74 78.805 10.261 78.185 9.731 C 77.545 9.218 77.086 8.719 76.81 8.231 C 76.534 7.743 76.423 7.232 76.461 6.675 C 76.499 6.118 76.808 5.338 77.346 4.909 C 77.886 4.481 78.594 4.264 79.425 4.367 C 80.003 4.44 79.93 4.44 80.163 4.512 C 80.396 4.585 80.607 4.693 80.798 4.838 C 80.902 4.92 80.967 5.038 80.958 5.168 L 80.845 7.346 C 80.831 7.551 80.752 7.638 80.589 7.627 C 80.425 7.616 80.447 7.579 80.396 7.519 C 80.356 7.448 80.331 7.371 80.32 7.29 C 80.123 6.416 79.91 5.803 79.68 5.451 C 79.449 5.099 79.152 4.909 78.77 4.881 C 78.388 4.853 78.147 4.948 77.912 5.174 C 77.677 5.399 77.548 5.69 77.525 6.042 C 77.501 6.394 77.594 6.906 77.841 7.279 C 78.09 7.633 78.55 8.095 79.225 8.648 C 79.829 9.159 80.283 9.714 80.572 10.276 C 80.862 10.839 80.985 11.445 80.94 12.095 C 80.896 12.745 80.583 13.581 80.021 14.064 C 79.461 14.528 78.605 14.759 77.883 14.677 L 77.839 14.668 Z"/></g><g transform="translate(56.671 0)"><path d="${FLASK_D}"/></g></svg>`;
const FLASK = (h = 18) => `<svg viewBox="56.2 -0.4 12.4 18.8" style="height:${h}px;width:auto" fill="currentColor" aria-hidden="true"><g transform="translate(56.671 0)"><path d="${FLASK_D}"/></g></svg>`;

const api = async (method, url, body) => {
  const r = await fetch(url, { method, headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined, credentials: 'same-origin' });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(j.error || 'Request failed'); e.status = r.status; e.data = j; throw e; }
  return j;
};
const toast = (msg, kind = '') => {
  const t = document.createElement('div'); t.className = 'toast';
  t.innerHTML = `<span class="${kind}">${kind === 'bad' ? '!' : '✓'}</span>${esc(msg)}`;
  document.body.appendChild(t); setTimeout(() => t.remove(), 3200);
};
const go = (h) => { location.hash = h; };
const mName = (id) => ((S.cat && S.cat.models.find((m) => m.id === id)) || {}).name || id;
const needLogin = (next) => { if (S.me) return false; sessionStorage.next = next || location.hash; go('#/signup'); return true; };

const ic = {
  play: '<path d="M7 5v14l11-7z"/>', img: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 15l5-5 4 4 3-3 6 6"/>',
  i2v: '<rect x="3" y="4" width="11" height="9" rx="2"/><path d="M14 9l7-4v10l-7-4M8 17v4M5 21h6"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>', mic: '<path d="M12 3a3 3 0 013 3v5a3 3 0 01-6 0V6a3 3 0 013-3zM5 11a7 7 0 0014 0M12 18v3"/>',
  move: '<circle cx="12" cy="5" r="2"/><path d="M12 7v6l-4 7M12 13l4 7M7 10h10"/>', sun: '<circle cx="12" cy="12" r="3.5"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>',
  ads: '<path d="M3 11l15-6v14L3 13zM7 13v5a2 2 0 004 0v-4"/>', grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  lib: '<path d="M4 4h4v16H4zM10 4h4v16h-4zM16 5l4 1-3 15-4-1z"/>', up: '<path d="M12 19V5M6 11l6-6 6 6"/>', clip: '<path d="M21 11.5l-8.6 8.6a5.5 5.5 0 01-7.8-7.8l8.6-8.6a3.7 3.7 0 015.2 5.2l-8.6 8.6a1.8 1.8 0 01-2.6-2.6l7.9-7.9"/>',
  dl: '<path d="M12 4v12M6 11l6 6 6-6M4 20h16"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.5-7 10-7 10z"/>',
  share: '<path d="M4 12v7h16v-7M12 3v12M7 8l5-5 5 5"/>', link: '<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>',
  arrow: '<path d="M7 17L17 7M9 7h8v8"/>', search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>', spark: '<path d="M12 3l2.2 6.3L21 12l-6.8 2.7L12 21l-2.2-6.3L3 12l6.8-2.7z"/>',
  logo: '<path d="M4 18V7l5 6 3-4 3 4 5-6v11"/>', bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', cut: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.5 7.5L20 18M8.5 16.5L20 6"/>'
};
const svg = (k, s = 18, w = 2, c = 'currentColor') => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${ic[k]}</svg>`;
const icoBox = (k) => `<span class="ico">${svg(k, 19, 2)}</span>`;

const TOOLMETA = {
  video: { name: 'Create Video', sub: 'Text or image to video with Seedance, Kling, Veo and Wan', icon: ['play', '#01D9A8', '#065E4B'] },
  image: { name: 'Create Image', sub: 'Thumbnails, ads and product shots', icon: ['img', '#FF7AB6', '#D6246E'] },
  i2v: { name: 'Image to Video', sub: 'Bring any still to life', icon: ['i2v', '#5EC8FF', '#0E7BD6'] },
  avatar: { name: 'Talking Avatars', sub: 'Your script, any face', icon: ['user', '#FBBF24', '#D97706'] },
  lipsync: { name: 'Lipsync', sub: 'Any face. Any voice. Your script', icon: ['mic', '#FF9A62', '#E2512A'] },
  motion: { name: 'Motion Control', sub: 'Copy moves from any clip', icon: ['move', '#A78BFA', '#6D28D9'] },
  upscale: { name: 'Relight + Upscale', sub: 'Fix the light, then sharp 4K', icon: ['sun', '#67E8F9', '#0891B2'] },
  ugc: { name: 'UGC Ads', sub: 'AI creators that sell your product', icon: ['ads', '#4ADE80', '#15803D'] }
};

/* ---------- shell ---------- */
function renderNav() {
  const h = location.hash || '#/';
  const L = [['#/', 'Home'], ['#/create/image', 'Image'], ['#/create/video', 'Video'], ['#/create/lipsync', 'Audio'], ['#/ads', 'Ads Studio'], ['#/studios', 'Studios'], ['#/community', 'Community'], ['#/presets', 'Presets']];
  const more = [['#/models', 'Models', 'Every model and what it costs'], ['#/developers', 'API and MCP', 'Generate from code or Claude'], ['#/learn', 'Learn', 'Guides and prompt recipes'], ['#/enterprise', 'Enterprise', 'Teams, security, invoicing'], ['#/pricing', 'Pricing', 'Plans and credits']];
  if (S.me && S.me.admin) more.push(['#/admin', 'Home page media', 'Admin: change home videos and images']);
  const menu = [...L, ...more, ...(S.me ? [['#/library', 'Library'], ['#/account', 'Account']] : [['#/login', 'Log in']])];
  $('#nav').innerHTML = `<a class="logo" href="#/" aria-label="Motion Labs home">${WORD(24)}</a>
  <nav class="links">${L.map(([u, l]) => `<a href="${u}" class="${(u === '#/' ? h === '#/' : h.startsWith(u)) ? 'on' : ''}">${l}</a>`).join('')}
  <div class="dd"><button>More ▾</button><div class="ddm">${more.map(([u, l, s]) => `<a href="${u}"><div>${l}<small>${s}</small></div></a>`).join('')}</div></div></nav>
  <div class="navr">${S.me ? `<a class="cred full" href="#/pricing">${svg('bolt', 14, 2, '#67E8CB')}<span id="credN">${S.me.credits}</span> credits</a>
    <a class="btn gho full" href="#/library">${svg('lib', 16)}Library</a><a class="btn glow" href="#/create/video">Create</a><a class="ava" href="#/account" title="Account">${esc(S.me.name[0] || 'M').toUpperCase()}</a>`
    : `<a class="btn gho full" href="#/pricing">Pricing</a><a class="btn lin" href="#/login">Log in</a><a class="btn glow" href="#/signup">Sign up</a>`}
  <button class="burger" id="burger" aria-label="Menu" aria-expanded="false" aria-controls="mmenu"><i></i><i></i></button></div>
  <div class="mmenu" id="mmenu">${menu.map(([u, l]) => `<a href="${u}" class="${(u === '#/' ? h === '#/' : h.startsWith(u)) ? 'on' : ''}">${l}</a>`).join('')}</div>`;
  const bg = $('#burger'), mm = $('#mmenu');
  const shut = () => { mm.classList.remove('open'); bg.setAttribute('aria-expanded', 'false'); };
  bg.onclick = (e) => { e.stopPropagation(); const o = mm.classList.toggle('open'); bg.setAttribute('aria-expanded', String(o)); };
  mm.onclick = (e) => { if (e.target.closest('a')) shut(); };
  document.onclick = (e) => { if (!e.target.closest('#nav')) shut(); };
  document.onkeydown = (e) => { if (e.key === 'Escape') shut(); };
  compactNav();
}
const footer = () => `<footer class="footer"><div class="ftop"><div class="fbrand"><a class="logo" href="#/" aria-label="Motion Labs home">${WORD(26)}</a><p>Every top AI video model in one studio, with real editors on call when you want a human finish.</p><a class="fmail" href="mailto:marketing@motionlabs.agency">marketing@motionlabs.agency</a></div>
<div class="fcols">${[['Create', [['Create Video', '#/create/video'], ['Create Image', '#/create/image'], ['Talking Avatars', '#/create/avatar'], ['Lipsync', '#/create/lipsync'], ['Upscale', '#/create/upscale']]],
  ['Studios', [['UGC Ads', '#/ads'], ['Short Drama', '#/studios'], ['Editing Room', '#/studios'], ['Human Finish', '#/studios'], ['Presets', '#/presets']]],
  ['Developers', [['Motion Labs API', '#/developers'], ['MCP for Claude', '#/developers'], ['All models', '#/models'], ['API keys', '#/account']]],
  ['Company', [['Pricing', '#/pricing'], ['Enterprise', '#/enterprise'], ['Learn', '#/learn'], ['Community', '#/community']]]]
  .map(([h, ls]) => `<div><h5>${h}</h5>${ls.map(([l, u]) => `<a href="${u}">${l}</a>`).join('')}</div>`).join('')}</div></div>
<div class="fbot"><span>© 2026 SYNTIXIS LABS PRIVATE LIMITED (Motion Labs) · Footage: Mixkit (free licence)</span><span class="flegal"><a href="#/legal/terms">Terms</a><a href="#/legal/privacy">Privacy</a><a href="#/legal/acceptable-use">Acceptable use</a><a href="#/legal/refunds">Refunds</a></span></div>
<div class="fword" aria-hidden="true"><div class="fw-base">${WORD()}</div><div class="fw-glow">${WORD().replace('fill="currentColor"', 'fill="url(#fwg)"').replace('<g ', '<defs><linearGradient id="fwg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#B3F4E5"/><stop offset=".45" stop-color="#01D9A8"/><stop offset="1" stop-color="#2EE65A"/></linearGradient></defs><g ')}</div></div></footer>`;
// Footer wordmark: a green light follows the pointer across the letters.
document.addEventListener('pointermove', (e) => {
  const w = e.target.closest && e.target.closest('.footer'); const fw = $('.fword'); if (!fw) return;
  const g = $('.fw-glow', fw), r = fw.getBoundingClientRect();
  if (!w || e.pointerType === 'touch') { g.classList.remove('live'); return; }
  g.classList.add('live'); g.style.setProperty('--mx', (e.clientX - r.left) + 'px'); g.style.setProperty('--my', (e.clientY - r.top) + 'px');
});

/* ---------- shared bits ---------- */
const mcard = (n, inner = '', style = '', cls = '') => `<div class="mc ${cls}" data-hov="${isImgU(n) ? '' : n}" style="${style}">${thumb(n)}<div class="shade"></div>${inner}</div>`;
function hoverPlay(root = document) {
  $$('[data-hov]', root).forEach((el) => {
    if (el._h) return; el._h = 1;
    if (!el.dataset.hov) return;
    el.addEventListener('mouseenter', () => { const t = $(':scope>video', el); if (t && isU(el.dataset.hov)) { t.loop = true; t.play().catch(() => {}); return; } if ($('video', el)) return; const v = document.createElement('video'); Object.assign(v, { src: V(el.dataset.hov), muted: true, loop: true, playsInline: true, autoplay: true }); v.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover'; el.insertBefore(v, el.children[1]); v.play().catch(() => {}); });
    el.addEventListener('mouseleave', () => { const v = $('video', el); if (!v || el.closest('.modal')) return; if (isU(el.dataset.hov)) { v.pause(); v.currentTime = 0.1; } else v.remove(); });
  });
}
const modelsOf = (kind) => S.cat.models.filter((m) => m.kind === kind);
// Mirrors unitCost() in server.js; the server is the source of truth and charges the same.
function costOf(tool, model, duration, takes) {
  const m = S.cat.models.find((x) => x.id === model) || S.cat.models[0];
  const k = S.cat.markup || 1, secs = Math.min(15, Math.max(4, duration)), rate = (S.cat.rates || {})[m.id] || m.perSec || m.flat || m.cost;
  if (tool === 'image') return Math.ceil((m.kind === 'image' ? rate : 5) * k) * takes;
  const tps = (S.cat.toolPerSec || {})[tool];
  if (tps) return Math.ceil(tps * secs * k) * takes;
  if (m.kind !== 'video') return Math.ceil(63 * secs * k) * takes;
  return (m.flat ? Math.ceil(rate * k) : Math.ceil(rate * secs * k)) * takes;
}
const ago = (t) => { const s = (Date.now() - t) / 1000; return s < 60 ? 'just now' : s < 3600 ? `${Math.floor(s / 60)}m ago` : s < 86400 ? `${Math.floor(s / 3600)}h ago` : `${Math.floor(s / 86400)}d ago`; };
async function refreshMe() { try { S.me = (await api('GET', '/api/me')).user; } catch { S.me = null; } renderNav(); }

function jobCard(j) {
  const sq = j.aspect === '1:1' || j.image;
  const hook = j.meta && j.meta.hook ? `<div style="position:absolute;left:12px;right:12px;bottom:12px;z-index:2;font-weight:600;font-size:13px;text-shadow:0 1px 8px rgba(0,0,0,.8)">${esc(j.meta.hook)}</div>` : '';
  const tag = `<span class="tag">${esc(j.meta && j.meta.fmt ? j.meta.fmt.toUpperCase() + ' · ' + j.aspect : (j.toolName || '').toUpperCase())}</span>`;
  if (j.status === 'done') return `<div class="mc job ${sq ? 'sq' : ''}" data-job="${j.id}" data-hov="${j.image ? '' : j.media}" style="cursor:pointer">${thumb(j.media, j.image)}<div class="shade"></div>${tag}${hook}
    <div class="jact"><button data-dl="${j.id}" title="Download">${svg('dl', 15)}</button><button data-del="${j.id}" title="Delete">${svg('trash', 15)}</button></div>
    ${hook ? '' : `<div class="bot"><span style="font-size:12.5px;color:rgba(255,255,255,.8);overflow:hidden;white-space:nowrap;text-overflow:ellipsis">${esc(j.prompt)}</span></div>`}</div>`;
  if (j.status === 'failed') return `<div class="mc job ${sq ? 'sq' : ''}"><div class="prog"><b class="bad">Take failed</b><span>${j.cost} credits refunded</span>${j.real && j.error ? `<span style="font-size:11.5px;color:var(--mut2);max-width:90%;text-align:center">${esc(j.error)}</span>` : ''}<button class="btn sm gho" data-retry="${j.id}">Try again</button></div></div>`;
  return `<div class="mc job ${sq ? 'sq' : ''}">${tag}<div class="prog"><div class="spin"></div><span>${j.status === 'queued' ? 'In queue' : `Rendering · ${j.progress}%`}</span><div class="bar"><i style="width:${j.progress}%"></i></div><span style="font-size:11.5px;color:var(--mut2)">${esc(mName(j.model))} · about ${j.eta}s left</span></div></div>`;
}
function bindJobs(root, jobs, rerun) {
  hoverPlay(root);
  $$('[data-job]', root).forEach((el) => el.addEventListener('click', (e) => { if (e.target.closest('.jact')) return; openJob(jobs.find((j) => j.id === el.dataset.job), rerun); }));
  $$('[data-del]', root).forEach((b) => b.addEventListener('click', async () => { if (!confirm('Delete this take? This cannot be undone.')) return; await api('DELETE', '/api/jobs/' + b.dataset.del); toast('Take deleted'); rerun(); }));
  $$('[data-dl]', root).forEach((b) => b.addEventListener('click', () => { const j = jobs.find((x) => x.id === b.dataset.dl); download(j); }));
  $$('[data-retry]', root).forEach((b) => b.addEventListener('click', () => { const j = jobs.find((x) => x.id === b.dataset.retry); go(`#/create/${j.tool === 'ugc' ? 'video' : j.tool}?prompt=${encodeURIComponent(j.prompt)}`); }));
}
const download = (j) => { const a = document.createElement('a'); a.href = j.image ? P(j.media) : V(j.media); if (isU(j.media)) a.target = '_blank'; a.download = `motionlabs-${j.id}.${j.image ? 'jpg' : 'mp4'}`; a.click(); };
function openJob(j, rerun) {
  const L = $('#layer');
  L.innerHTML = `<div class="modal"><div class="box">${j.image ? `<img src="${P(j.media)}">` : `<video src="${V(j.media)}" ${isU(j.media) ? '' : `poster="${P(j.media)}"`} controls autoplay loop playsinline></video>`}
  <div class="info"><div class="row"><span class="eyebrow">${esc(j.toolName)}</span><button style="margin-left:auto" id="mx">${svg('x', 18)}</button></div>
  <div style="font-size:16px;line-height:1.45">${esc(j.meta && j.meta.hook ? j.meta.hook : j.prompt)}</div>
  <div>${[['Model', mName(j.model)], ['Format', j.aspect], ['Length', j.image ? 'Still' : j.duration + 's'], ['Credits', j.cost], ['Made', ago(j.created)], ['Human Finish', j.human ? 'With an editor' : 'Not requested']].map(([k, v]) => `<div class="kv">${k}<b>${esc(v)}</b></div>`).join('')}</div>
  <div class="grid" style="grid-template-columns:1fr 1fr;margin-top:6px"><button class="btn pri" id="mdl">${svg('dl', 15)}Download</button><button class="btn gho" id="mpub">${svg('share', 15)}Share</button>
  <button class="btn gho" id="mre">${svg('spark', 15)}Recreate</button><button class="btn gho" id="mhf">${svg('cut', 15)}Human Finish</button></div>
  <p class="sub" style="font-size:12.5px;margin:4px 0 0">Human Finish sends this take to a vetted editor for grading, cuts and captions. 150 credits, first one free on Creator.</p></div></div></div>`;
  const close = () => { L.innerHTML = ''; };
  $('.modal', L).addEventListener('click', (e) => { if (e.target.classList.contains('modal')) close(); });
  $('#mx').onclick = close;
  $('#mdl').onclick = () => download(j);
  $('#mre').onclick = () => { close(); go(`#/create/${j.tool === 'ugc' ? 'video' : j.tool}?prompt=${encodeURIComponent(j.prompt)}`); };
  $('#mpub').onclick = async () => { try { await api('POST', `/api/jobs/${j.id}/publish`, {}); toast('Shared to the community'); } catch (e) { toast(e.message, 'bad'); } };
  $('#mhf').onclick = async () => { try { const r = await api('POST', `/api/jobs/${j.id}/human-finish`, {}); toast(r.free ? 'Sent to an editor (included in your plan)' : 'Sent to an editor · 150 credits'); refreshMe(); close(); rerun && rerun(); } catch (e) { toast(e.message, 'bad'); } };
}
function pollWhilePending(jobs, fn) {
  clearTimeout(S.poll);
  if (jobs.some((j) => j.status === 'queued' || j.status === 'rendering')) S.poll = setTimeout(fn, 1500);
  else refreshMe();
}

/* ---------- pages ---------- */
const PAGES = {};

// Company logos for each model (LobeHub Icons, MIT). See public/logos/NOTICE.txt.
const LOGO = { 'seedance-2.5': 'bytedance', 'kling-4.0': 'kling', veo: 'deepmind', 'wan-3.0': 'alibaba', 'nano-banana': 'nanobanana', 'gpt-image': 'openai', elevenlabs: 'elevenlabs' };
// Built-in home page media, by slot (the admin dashboard can override each one).
const homeDefaults = () => Object.fromEntries([
  ...['50438', '50423', '33896', '9101', '805'].map((n, i) => ['car.' + i, n]),
  ...['51295', '50420', '44559', '4851', '9582', '805', '35540', '52152'].map((n, i) => ['fl.' + i, n]),
  ...['50420', '33201', '50426', '4859', '52152', '49647', '49647', '50423', '34480', '50420', '33201', '50426'].map((n, i) => ['ban.' + i, n])]);
PAGES.home = async () => {
  const sl = (k, d) => (S.cat.slots || {})[k] || d;
  const car = [['50438', 'Create Video', 'Text or image to video with Seedance, Kling, Veo and Wan', '#/create/video'], ['50423', 'UGC Ads', 'AI creators that sell your product', '#/ads'], ['33896', 'Motion Control', 'Copy moves from any clip', '#/create/motion'], ['9101', 'Talking Avatars', 'Your script, any face', '#/create/avatar'], ['805', 'Relight + Upscale', 'Fix the light, then sharp 4K', '#/create/upscale']];
  car.forEach((c, i) => { c[0] = sl('car.' + i, c[0]); });
  const fl = [['51295', -8, 10, 150, 190, -6], ['50420', 96, 60, 150, 236, -4], ['44559', -30, 270, 130, 170, 5], ['4851', 112, 300, 128, 150, 3], ['9582', 1150, 60, 148, 200, 5], ['805', 1222, -20, 130, 160, 8], ['35540', 1204, 250, 150, 170, -3], ['52152', 1100, 270, 120, 150, 4]];
  fl.forEach((c, i) => { c[0] = sl('fl.' + i, c[0]); });
  const chips = [['Shorts', 150, 40, -4], ['UGC', 38, 248, 0], ['Animation', 178, 350, 4], ['Product', 24, 120, -6], ['Talking avatar', 1080, 40, 3], ['AI ads', 1250, 206, -3], ['Cinematic', 1140, 350, -5]];
  const tiles = [['video'], ['i2v'], ['ugc', 'New'], ['lipsync'], ['motion', 'Hot'], ['upscale']];
  const pr = S.cat.presets.filter((p) => p.cat === 'camera');
  const left = [[['50420', ''], ['33201', '']], [['50426', 'My 10pm skin routine'], ['4859', '"Week two. Look at this."']], [['52152', 'The spa glow, at home'], ['49647', '']]];
  const right = [[['49647', 'POV: your skin finally behaves'], ['50423', 'Unboxing it, day one']], [['34480', 'How we shot this in 1 prompt'], ['50420', '']], [['33201', ''], ['50426', '']]];
  [...left, ...right].flat().forEach((c, i) => { c[0] = sl('ban.' + i, c[0]); });
  const col = (c, x, y, r) => `<div class="bcol" style="left:${x}px;top:${y}px;transform:rotate(${r}deg)">${c.map(([n, t]) => `<div style="position:relative"><img src="${P(n)}" alt="">${t ? `<span style="position:absolute;left:8px;right:8px;bottom:8px;font-size:11.5px;font-weight:600;text-shadow:0 1px 6px rgba(0,0,0,.8)">${esc(t)}</span>` : ''}</div>`).join('')}</div>`;
  const win = [['play', 'Create'], ['ads', 'Ads Studio'], ['cut', 'Edit'], ['sun', 'Upscale']];
  const recent = [['Glow serum launch', 4], ['Founder talking head', 5], ['Sneaker drop B-roll', 6], ['Spa day UGC', 7]];
  $('#view').innerHTML = `<section class="mh"><canvas class="wave" id="wave" aria-hidden="true"></canvas><div class="mh-fade"></div>
  <div class="mh-in"><a class="mh-pill" href="#/models"><span class="dot"></span><span class="pl-l">Seedance 2.5, Kling 4.0, Veo and Wan 3.0 are live</span><span class="pl-s">New: Seedance 2.5 and Kling 4.0</span><span class="ar">${svg('arrow', 13, 2.2)}</span></a>
  <h1 class="mh-t">The AI video studio<br><span class="gtext">for brands, agencies and creators.</span></h1>
  <p class="mh-s">Every top video and image model in one place. Prompt it, preview it, and get real editors on call when you want a human finish.</p>
  <div class="mh-cta"><a class="btn mh-b1" href="#/create/video">Start creating free</a><a class="btn mh-b2" href="#/developers"><img src="/logos/claude.svg" alt="" width="16" height="16"><img src="/logos/openai.svg" alt="" width="16" height="16">Connect Claude or ChatGPT</a></div></div>
  <div class="mwin"><div class="mw-bar"><span class="mw-dots"><i></i><i></i><i></i></span><div class="mw-tabs">${win.map(([i, t], k) => `<span class="${k ? '' : 'on'}">${svg(i, 15)}${t}</span>`).join('')}</div><span class="mw-cr mono">${svg('bolt', 12, 2, '#67E8CB')}1,240 CR</span></div>
  <div class="mw-body"><aside class="mw-side"><a class="mw-new" href="#/create/video">${svg('spark', 14)}New project</a><div class="mw-lbl mono">RECENT</div>
  ${recent.map(([t, k], j) => `<div class="mw-rec ${j ? '' : 'on'}"><img src="${P(sl('fl.' + k, homeDefaults()['fl.' + k]))}" alt=""><span>${t}</span></div>`).join('')}</aside>
  <div class="mw-main"><div class="mw-ask">A creator unboxing my serum in a sunlit bathroom, hook in the first second</div>
  <div class="mw-res">${[0, 1, 2, 3].map((k) => { const n = sl('fl.' + k, homeDefaults()['fl.' + k]); return mcard(n, `<span class="tag">TAKE ${k + 1}</span>`, '', 'mw-take'); }).join('')}</div>
  <div class="composer"><textarea id="hp" rows="2" placeholder="A creator unboxing my serum in a sunlit bathroom, hook in the first second, warm and real"></textarea>
  <div class="row cbar"><button class="btn sm" id="hclip" title="Start from an image">${svg('clip', 17)}</button>
  <select class="opt" id="hm">${modelsOf('video').map((m) => `<option value="${m.id}">${m.name}</option>`).join('')}</select>
  <select class="opt" id="ha"><option>9:16</option><option>16:9</option><option>1:1</option></select><select class="opt" id="hd"><option value="5" selected>5s</option><option value="10">10s</option><option value="15">15s</option></select>
  <select class="opt" id="ht"><option value="1" selected>1 take</option><option value="2">2 takes</option><option value="4">4 takes</option></select>
  <span class="mono hcost" id="hcost"></span><button class="btn pri send" id="hgo" title="Generate">${svg('up', 18, 2.4, '#fff')}</button></div></div>
  <div class="row mw-chips">${['UGC ad', 'Product spin', 'Talking avatar', 'Cinematic B-roll', 'Dance trend'].map((t) => `<button class="chip" data-starter="${t}">${t}</button>`).join('')}</div></div></div></div></section>
  <div class="wrap">
  <div class="row pwr"><span class="mono">POWERED BY</span>${S.cat.models.map((m) => `<a href="#/models" class="pw">${LOGO[m.id] ? `<img src="/logos/${LOGO[m.id]}.svg" alt="" width="18" height="18">` : ''}<span>${m.name}</span></a>`).join('')}</div>
  <section class="sec"><div class="sechead"><h2 class="h2 big">Any kind of video, <span class="gtext">one studio.</span></h2><p class="sub sh-r">Shorts, UGC ads, product spins and talking heads. Pick a lane and start from a proven setup.</p></div>
  <div class="acc" id="car">${car.map(([n, t, s, u], k) => `<a href="${u}" class="acc-i ${k ? '' : 'on'}" data-v="${esc(n)}">${thumb(n, true)}<div class="shade"></div><div class="acc-c"><b>${t}</b><span>${s}</span></div><span class="acc-go">${svg('arrow', 16, 2.2)}</span></a>`).join('')}</div></section>
  <section class="sec"><div class="sechead"><h2 class="h2">What will you <span class="gtext">create today?</span></h2><a class="btn gho sm" href="#/studios">All tools</a></div>
  <div class="grid" style="grid-template-columns:repeat(4,1fr);gap:16px">
  <a href="#/developers" class="panel tile mcp" style="grid-row:span 2;border-color:rgba(1,217,168,.4)"><div style="position:absolute;inset:0;background:radial-gradient(60% 50% at 50% 35%,rgba(1,184,143,.22),rgba(1,184,143,0))"></div>
  <div class="mcpl"><div class="mi"><span class="panel side"><img src="/logos/claude.svg" alt="Claude" width="34" height="34"></span><small>Claude</small></div><div class="mi"><span class="logo"><i class="core">${FLASK(58)}</i></span><small>Motion Labs</small></div><div class="mi"><span class="panel side"><img src="/logos/openai.svg" alt="ChatGPT" width="32" height="32"></span><small>ChatGPT</small></div></div>
  <div class="tb"><b>Motion Labs MCP</b><span>Generate images and video in Claude and ChatGPT</span></div></a>
  ${tiles.map(([k, b]) => { const t = TOOLMETA[k]; return `<a href="${k === 'ugc' ? '#/ads' : '#/create/' + k}" class="panel tile">${b ? `<span class="badge ${b === 'Hot' ? 'hot' : ''}">${b}</span>` : ''}${icoBox(...t.icon)}<div class="tb"><b>${t.name}</b><span>${t.sub}</span></div></a>`; }).join('')}</div></section>
  <section class="sec"><div class="banner"><div style="position:absolute;inset:0;background:repeating-linear-gradient(90deg,rgba(255,255,255,.04) 0 1px,transparent 1px 6px)"></div>
  ${col(left[0], -80, -40, -3)}${col(left[1], 84, -10, -3)}${col(left[2], 248, 20, -3)}${col(right[0], 1046, 20, 3)}${col(right[1], 1210, -10, 3)}${col(right[2], 1374, -40, 3)}
  <div class="bctr" style="position:absolute;left:50%;top:70px;transform:translateX(-50%);text-align:center;width:620px"><div class="mono" style="font-size:13px;letter-spacing:.14em;color:#E6FBF6">✦ ADS STUDIO ✦</div>
  <div class="btit" style="font-size:64px;font-weight:700;letter-spacing:-.05em;line-height:.98;margin-top:16px">Paste a link.<br><span style="color:#B3F4E5">Get 12 ads back.</span></div>
  <form id="adf" class="row" style="margin:28px auto 0;width:480px;max-width:100%;height:54px;border-radius:14px;background:rgba(0,0,0,.55);border:1px solid rgba(255,255,255,.22);padding:0 6px 0 16px;backdrop-filter:blur(10px)"><span style="opacity:.6">${svg('link', 16)}</span><input id="adu" placeholder="yourstore.com/products/glow-serum" style="flex:1;background:none;border:0;outline:none;font-size:14.5px"><button class="btn wht" style="height:42px">Make ads</button></form></div></div></section>
  <section class="sec"><div class="sechead"><h2 class="h2">One-click presets</h2><div class="seg" id="pseg">${['camera', 'effects', 'transitions', 'styles', 'trends'].map((c, k) => `<button data-c="${c}" class="${k ? '' : 'on'}">${{ camera: 'Camera moves', effects: 'Effects', transitions: 'Transitions', styles: 'Styles', trends: 'Trends' }[c]}</button>`).join('')}</div><a class="btn gho sm" href="#/presets">See all ${S.cat.presets.length}</a></div>
  <div class="grid" id="prow" style="grid-template-columns:repeat(6,1fr)"></div></section>
  <section class="sec"><div class="sechead"><h2 class="h2">Made on Motion Labs</h2><a class="btn gho sm" href="#/community">Open community</a></div><div class="masonry" id="hcom"></div></section>
</div>
  <section class="mcta"><canvas class="wave fill" id="wave2" aria-hidden="true"></canvas><div class="mcta-in">
  <h2 class="mcta-t">Your next ad is <span class="it">one prompt away.</span></h2><p class="mcta-s">Free credits on sign up. No card. Failed takes are refunded.</p>
  <div class="mh-cta"><a class="btn mh-b1" href="#/create/video">Generate free</a><a class="btn mh-b2" href="#/developers"><img src="/logos/claude.svg" alt="" width="16" height="16"><img src="/logos/openai.svg" alt="" width="16" height="16">Connect Claude or ChatGPT</a></div></div></section>${footer()}`;
  const presetRow = (c) => { $('#prow').innerHTML = S.cat.presets.filter((p) => p.cat === c).slice(0, 6).map((p) => `<a href="#/create/video?preset=${p.id}">${mcard(p.media, `<span class="tag">${c.toUpperCase()}</span>${p.hot ? '<span class="badge hot" style="position:absolute;right:10px;top:10px;z-index:2">Hot</span>' : ''}<div class="bot"><span class="tt">${p.name}</span><span class="use">Use</span></div>`, 'height:270px')}</a>`).join(''); hoverPlay($('#prow')); };
  presetRow('camera');
  $$('#pseg button').forEach((b) => b.onclick = () => { $$('#pseg button').forEach((x) => x.classList.toggle('on', x === b)); presetRow(b.dataset.c); });
  const upd = () => { $('#hcost').textContent = costOf('video', $('#hm').value, +$('#hd').value, +$('#ht').value) + ' CR'; };
  ['#hm', '#hd', '#ht'].forEach((s) => $(s).onchange = upd); upd();
  const starters = { 'UGC ad': 'A creator unboxing my serum in a sunlit bathroom, hook in the first second, warm and real', 'Product spin': 'Slow 360 spin of a matte black bottle on wet stone, soft rim light', 'Talking avatar': 'Friendly founder explains our app in 15 seconds, looking at camera', 'Cinematic B-roll': 'Sports car at golden hour, low tracking shot, anamorphic flare', 'Dance trend': 'Neon dancer in violet smoke, one take, slow motion on the drop' };
  $$('[data-starter]').forEach((b) => b.onclick = () => { $('#hp').value = starters[b.dataset.starter]; $('#hp').focus(); });
  $('#hclip').onclick = () => go('#/create/i2v');
  $('#hgo').onclick = () => {
    const q = new URLSearchParams({ prompt: $('#hp').value || $('#hp').placeholder, model: $('#hm').value, aspect: $('#ha').value, duration: $('#hd').value, takes: $('#ht').value, auto: '1' });
    if (needLogin('#/create/video?' + q)) return; go('#/create/video?' + q);
  };
  $('#adf').onsubmit = (e) => { e.preventDefault(); const u = $('#adu').value || 'yourstore.com/products/glow-serum'; if (needLogin('#/ads?url=' + encodeURIComponent(u))) return; go('#/ads?url=' + encodeURIComponent(u)); };
  accordion($('#car'));
  // Pull the hero up behind the floating nav, whatever height the nav wraps to.
  const fit = () => { const mh = $('.mh'); if (!mh) return removeEventListener('resize', fit); const nb = Math.round($('#nav').offsetTop + $('#nav').offsetHeight); mh.style.marginTop = -nb + 'px'; mh.style.paddingTop = nb + (innerWidth <= 560 ? 28 : 68) + 'px'; };
  fit(); addEventListener('resize', fit);
  mountWave($('#wave')); mountWave($('#wave2'), 1);
  const { posts } = await api('GET', '/api/community');
  $('#hcom').innerHTML = communityCols(posts.slice(0, 12));
  bindCommunity($('#hcom'), posts);
  hoverPlay();
};

// Home: hover a card to expand it and play its clip.
function accordion(root) {
  const items = $$('.acc-i', root);
  const open = (el) => items.forEach((x) => {
    const on = x === el; x.classList.toggle('on', on);
    let v = $('video', x);
    if (on && !v) { v = document.createElement('video'); Object.assign(v, { src: V(x.dataset.v), muted: true, loop: true, playsInline: true, autoplay: true }); x.prepend(v); }
    if (v) { if (on) v.play().catch(() => {}); else v.pause(); }
  });
  items.forEach((x) => x.addEventListener('mouseenter', () => open(x)));
  open(items[0]);
}

// Home: flowing green silk wave (WebGL). Falls back to the CSS gradient behind it.
function mountWave(cv, flip = 0) {
  if (!cv) return;
  const gl = cv.getContext('webgl', { antialias: false, alpha: false });
  if (!gl) return;
  const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const fs = `precision mediump float;uniform vec2 r;uniform float t;uniform float fl;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
vec3 silk(vec2 uv,float as,float T){vec2 q=vec2((uv.x-.5)*as*.75,uv.y*1.6);
float a=fb(q*vec2(1.,1.8)+vec2(T*1.1,0.));
float b=fb(q*vec2(.7,2.6)+vec2(-T*.8,a*1.6)+3.1);
float f=fb(vec2(q.x*.55+b*1.3+T*.45,q.y*2.+a*2.2));
vec3 c=mix(vec3(.01,.2,.13),vec3(.03,.5,.3),smoothstep(.15,.85,f));
c=mix(c,vec3(.08,.72,.4),smoothstep(.45,.85,b)*.8);
c=mix(c,vec3(.22,.88,.45),smoothstep(.55,.9,f*b*1.7)*.7);
c=mix(c,vec3(.02,.3,.2),smoothstep(.55,.2,a*1.2)*.45);
c+=vec3(.6,1.,.8)*pow(smoothstep(.55,.9,a*b*1.6),2.)*.2;
float band=smoothstep(.55,.8,uv.y)*smoothstep(1.,.82,uv.y);
c*=.8+.55*band;
c*=smoothstep(1.,.78,uv.y);
c=mix(vec3(.02,.031,.027),c,smoothstep(.0,.32,uv.y));
return c;}
void main(){vec2 uv=gl_FragCoord.xy/r;float as=r.x/r.y;float T=t*.07;
if(fl>.5){vec3 k=silk(uv,as,T);gl_FragColor=vec4(k+(h(gl_FragCoord.xy+fract(t))-.5)*.035*smoothstep(.0,.25,length(k)),1.);return;}
vec2 p=vec2((uv.x-.5)*as,uv.y);
float sx=abs(p.x)/(as*.5);
vec3 deep=vec3(.0,.2,.15),em=vec3(.0,.78,.58),lime=vec3(.25,.96,.45),mint=vec3(.82,1.,.92);
vec3 c=vec3(0.);
for(int i=0;i<3;i++){float fi=float(i);
float ei=.1+fi*.09+(.62-fi*.06)*pow(sx,1.35+fi*.2)+.06*sin(p.x*(1.5+fi*.6)+T*(2.1-fi*.5)+fi*2.1)+.1*(fb(vec2(p.x*.8-T*.55+fi*3.,T*.3+fi))-.5);
float di=p.y-ei;
float w=fb(vec2(p.x*1.4+T*.7+fi*5.,di*3.-T*.4));
float sheet=smoothstep(.07,-.09,di);
float sh=smoothstep(-.5,0.,di);
vec3 col=mix(deep,mix(em,lime,w*(fi==1.?.9:.45)),.25+.75*sh);
col*=.55+.6*sh*(.6+.6*w);
c=mix(c,col,sheet*(.92-fi*.1));
c+=mix(lime,mint,.5)*exp(-abs(di+.02)*15.)*(.16+.2*w)*(1.-fi*.25);}
c*=mix(1.,.2,smoothstep(-.4,-1.2,p.y-.2-.6*pow(sx,1.4)));
c+=(h(gl_FragCoord.xy+fract(t))-.5)*.035;
gl_FragColor=vec4(c,1.);}`;
  const sh = (k, src) => { const o = gl.createShader(k); gl.shaderSource(o, src); gl.compileShader(o); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uR = gl.getUniformLocation(pr, 'r'), uT = gl.getUniformLocation(pr, 't'); gl.uniform1f(gl.getUniformLocation(pr, 'fl'), flip);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let vis = true, t0 = performance.now() - 20000;
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; }).observe(cv);
  const frame = (now) => {
    if (!cv.isConnected) return;
    const k = Math.min(devicePixelRatio || 1, 1) * 0.6, w = Math.round(cv.clientWidth * k), h = Math.round(cv.clientHeight * k);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
    if (vis) { gl.uniform2f(uR, w, h); gl.uniform1f(uT, (now - t0) / 1000); gl.drawArrays(gl.TRIANGLES, 0, 3); cv.classList.add('on'); }
    if (!still) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

function communityCols(posts) {
  const n = innerWidth <= 560 ? 2 : innerWidth <= 900 ? 3 : 6;
  const cols = Array.from({ length: n }, () => []);
  posts.forEach((p, k) => cols[k % n].push([p, (k % 2 === 0) === (Math.floor(k / n) % 2 === 0) ? 300 : 240]));
  return cols.map((c) => `<div>${c.map(([p, h]) => mcard(p.media, `<span class="tag">${esc(p.model.toUpperCase())}</span><div class="bot" style="font-size:12.5px"><button data-like="${p.id}" class="row" style="gap:5px;color:${p.liked ? '#FF7AB6' : '#fff'}">${svg('heart', 14, 2)}<span>${p.likes}</span></button><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(p.handle)}</span><button class="use" data-rec="${p.id}">Recreate</button></div>`, `height:${h}px`)).join('')}</div>`).join('');
}
function bindCommunity(root, posts) {
  hoverPlay(root);
  $$('[data-like]', root).forEach((b) => b.onclick = async (e) => { e.stopPropagation(); if (needLogin()) return; const r = await api('POST', `/api/community/${b.dataset.like}/like`, {}); b.style.color = r.liked ? '#FF7AB6' : '#fff'; $('span', b).textContent = r.likes; });
  $$('[data-rec]', root).forEach((b) => b.onclick = (e) => { e.stopPropagation(); const p = posts.find((x) => x.id == b.dataset.rec); go(`#/create/video?prompt=${encodeURIComponent(p.title)}&model=${encodeURIComponent((S.cat.models.find((m) => m.name === p.model) || {}).id || 'seedance-2.5')}`); });
}

/* ---- create app ---- */
PAGES.create = async (tool, q) => {
  if (!TOOLMETA[tool] || tool === 'ugc') return go('#/create/video');
  if (needLogin()) return;
  const t = TOOLMETA[tool];
  const vm = modelsOf('video');
  const st = { model: q.get('model') || (tool === 'image' ? 'nano-banana' : 'seedance-2.5'), aspect: q.get('aspect') || (tool === 'image' ? '1:1' : '9:16'), duration: +q.get('duration') || 5, takes: +q.get('takes') || (tool === 'image' ? 4 : 1), preset: q.get('preset') || '', file: null, file2: null, opt: '' };
  const side = [['Create', [['video'], ['image'], ['i2v']]], ['Characters', [['avatar'], ['lipsync'], ['motion']]], ['Finish', [['upscale']]]];
  // New accounts start on the best video model their credits cover, so the first Generate works.
  if (!q.get('model') && ['video', 'i2v'].includes(tool)) { const ok = vm.find((m) => costOf(tool, m.id, st.duration, st.takes) <= S.me.credits); if (ok) st.model = ok.id; }
  const pills = (id, arr, cur) => `<div class="pills" data-p="${id}">${arr.map(([v, l]) => `<button data-v="${v}" class="${String(v) === String(cur) ? 'on' : ''}">${l}</button>`).join('')}</div>`;
  const drop = (id, label) => `<label class="drop" id="${id}"><input type="file" accept="image/*,video/*,audio/*" hidden><span>${svg('up', 16)}<br>${label}<br><small style="color:var(--mut2)">Drag a file here or click to upload</small></span></label>`;
  const fields = {
    video: () => `<label class="lb">Prompt</label><textarea class="in" id="pr" rows="5" placeholder="Describe the shot: subject, action, camera, light"></textarea>
      <label class="lb">Start frame (optional)</label>${drop('f1', 'Add a start frame')}
      <label class="lb">Model</label><select class="in" id="md">${vm.map((m) => `<option value="${m.id}">${m.name} · ${m.res} · ${m.tag}</option>`).join('')}</select>
      <label class="lb">Preset</label><select class="in" id="ps"><option value="">None</option>${S.cat.presets.map((p) => `<option value="${p.id}">${p.name}</option>`).join('')}</select>
      <label class="lb">Format</label>${pills('aspect', [['9:16', '9:16'], ['16:9', '16:9'], ['1:1', '1:1']], st.aspect)}
      <label class="lb">Length</label>${pills('duration', [[5, '5s'], [10, '10s'], [15, '15s']], st.duration)}
      <label class="lb">Takes</label>${pills('takes', [[1, '1'], [2, '2'], [3, '3'], [4, '4']], st.takes)}`,
    image: () => `<label class="lb">Prompt</label><textarea class="in" id="pr" rows="5" placeholder="Product on wet stone, soft rim light, 85mm"></textarea>
      <label class="lb">Reference (optional)</label>${drop('f1', 'Add a reference image')}
      <label class="lb">Model</label><select class="in" id="md">${modelsOf('image').map((m) => `<option value="${m.id}">${m.name} · ${m.tag}</option>`).join('')}</select>
      <label class="lb">Format</label>${pills('aspect', [['1:1', '1:1'], ['4:5', '4:5'], ['9:16', '9:16'], ['16:9', '16:9']], st.aspect)}
      <label class="lb">Images</label>${pills('takes', [[1, '1'], [2, '2'], [4, '4']], st.takes)}`,
    i2v: () => `<label class="lb">Image</label>${drop('f1', 'Upload the still to animate')}<label class="lb">Motion</label><textarea class="in" id="pr" rows="3" placeholder="Slow push in, hair moves in the wind"></textarea>
      <label class="lb">Model</label><select class="in" id="md">${vm.map((m) => `<option value="${m.id}">${m.name}</option>`).join('')}</select>
      <label class="lb">Length</label>${pills('duration', [[5, '5s'], [10, '10s']], st.duration)}<label class="lb">Takes</label>${pills('takes', [[1, '1'], [2, '2'], [4, '4']], st.takes)}`,
    avatar: () => `<label class="lb">Face</label><div class="grid" style="grid-template-columns:repeat(4,1fr);gap:8px" id="faces">${['9101', '4859', '33201', '50420'].map((n, k) => `<button data-face="${n}" class="mc" style="height:86px;${k ? '' : 'box-shadow:0 0 0 2px #01A07C'}"><img src="${P(n)}" alt=""></button>`).join('')}</div>
      <label class="lb">Or upload a face</label>${drop('f1', 'Upload a photo')}<label class="lb">Script</label><textarea class="in" id="pr" rows="4" placeholder="Hi, I'm Aria. Three drops, every night. That's the whole routine."></textarea>
      <label class="lb">Voice</label><select class="in" id="vo"><option>Aria, warm</option><option>Leo, calm</option><option>Maya, upbeat</option><option>Clone my voice</option></select>
      <label class="lb">Language</label>${pills('opt', [['EN', 'English'], ['ES', 'Spanish'], ['HI', 'Hindi'], ['JA', 'Japanese']], 'EN')}<label class="lb">Length</label>${pills('duration', [[5, '5s'], [10, '10s'], [15, '15s']], st.duration)}`,
    lipsync: () => `<label class="lb">Face video or photo</label>${drop('f1', 'Upload the face')}<label class="lb">Audio</label>${drop('f2', 'Upload audio, or type a script below')}
      <label class="lb">Script</label><textarea class="in" id="pr" rows="3" placeholder="Type what they should say"></textarea><label class="lb">Language</label>${pills('opt', [['EN', 'English'], ['ES', 'Spanish'], ['HI', 'Hindi'], ['JA', 'Japanese'], ['+26', '+26']], 'EN')}`,
    motion: () => `<label class="lb">Reference clip (the moves)</label>${drop('f1', 'Upload a dance or action clip')}<label class="lb">Your character</label>${drop('f2', 'Upload a character image')}
      <label class="lb">Match</label>${pills('opt', [['full', 'Full body'], ['upper', 'Upper body'], ['face', 'Face only']], 'full')}<label class="lb">Notes (optional)</label><textarea class="in" id="pr" rows="2" placeholder="Keep the background from the reference"></textarea>`,
    upscale: () => `<label class="lb">Your clip or image</label>${drop('f1', 'Upload what you shot')}<label class="lb">Light</label>${pills('opt', [['golden', 'Golden hour'], ['neon', 'Neon night'], ['softbox', 'Softbox'], ['moon', 'Moonlight']], 'neon')}
      <label class="lb">Upscale</label>${pills('duration', [[5, '2x'], [10, '4K']], st.duration)}<label class="lb">Notes (optional)</label><textarea class="in" id="pr" rows="2" placeholder="Warmer skin, keep the shadows"></textarea>`
  };
  $('#view').innerHTML = `<div class="app"><aside class="side">${side.map(([h, ls]) => `<h6>${h}</h6>${ls.map(([k]) => `<a href="#/create/${k}" class="${k === tool ? 'on' : ''}">${svg(TOOLMETA[k].icon[0], 17)}${TOOLMETA[k].name}</a>`).join('')}`).join('')}
    <h6>Studios</h6><a href="#/ads">${svg('ads', 17)}Ads Studio</a><a href="#/presets">${svg('grid', 17)}Presets</a><a href="#/library">${svg('lib', 17)}Library</a></aside>
  <section class="ctrl"><div class="row">${icoBox(...t.icon)}<div><div style="font-size:17px;font-weight:600">${t.name}</div><div class="sub" style="font-size:13px">${t.sub}</div></div></div>${fields[tool]()}
    <div class="gen"><div class="cost"><span id="costL"></span><span>You have <b id="haveL">${S.me.credits}</b></span></div><button class="btn pri lg" id="gen" style="width:100%">${svg('spark', 16, 2, '#fff')}Generate</button><div class="err" id="err"></div><p class="aup">By generating you agree to the <a href="#/legal/acceptable-use">Acceptable Use Policy</a>. Label AI content where required.</p></div></section>
  <section class="feed"><div class="sechead"><h2 class="h2" style="font-size:20px">Your takes</h2><div class="seg" id="fseg"><button class="on" data-f="tool">${t.name}</button><button data-f="all">All tools</button></div><a class="btn gho sm" href="#/library">Open library</a></div><div class="jobs" id="jobs"></div></section></div>`;
  if ($('#md')) $('#md').value = st.model;
  if ($('#ps')) $('#ps').value = st.preset;
  if (q.get('prompt') && $('#pr')) $('#pr').value = q.get('prompt');
  $$('[data-p]').forEach((g) => $$('button', g).forEach((b) => b.onclick = () => { $$('button', g).forEach((x) => x.classList.toggle('on', x === b)); st[g.dataset.p] = isNaN(+b.dataset.v) ? b.dataset.v : +b.dataset.v; cost(); }));
  $$('[data-face]').forEach((b) => b.onclick = () => { $$('[data-face]').forEach((x) => x.style.boxShadow = x === b ? '0 0 0 2px #01A07C' : 'none'); st.face = b.dataset.face; });
  $$('.drop').forEach((d) => { const inp = $('input', d); inp.onchange = () => { const f = inp.files[0]; if (!f) return; st[d.id === 'f1' ? 'file' : 'file2'] = f.name; if (d.id === 'f1') st.fileData = null; $('span', d).innerHTML = `${svg('clip', 15)} ${esc(f.name)}<br><small style="color:var(--mut2)">Click to replace</small>`; if (f.type.startsWith('image/')) { const r = new FileReader(); r.onload = () => { if (d.id === 'f1' && f.size < 10e6) st.fileData = r.result; let i = $('img', d); if (!i) { i = document.createElement('img'); d.prepend(i); } i.src = r.result; }; r.readAsDataURL(f); } };
    d.ondragover = (e) => { e.preventDefault(); d.style.borderColor = '#01D9A8'; }; d.ondrop = (e) => { e.preventDefault(); inp.files = e.dataTransfer.files; inp.onchange(); }; });
  // Lengths a model cannot render are disabled (Veo stops at 8s).
  const capDur = () => { const g = $('[data-p="duration"]'); if (!g || !['video', 'i2v'].includes(tool)) return; const max = (vm.find((m) => m.id === st.model) || {}).max || 15;
    $$('button', g).forEach((x) => { x.disabled = +x.dataset.v > max; x.title = x.disabled ? `Up to ${max}s on this model` : ''; });
    if (st.duration > max) { st.duration = Math.max(...$$('button', g).filter((x) => !x.disabled).map((x) => +x.dataset.v)); $$('button', g).forEach((x) => x.classList.toggle('on', +x.dataset.v === st.duration)); } };
  if ($('#md')) $('#md').onchange = () => { st.model = $('#md').value; capDur(); cost(); };
  capDur();
  const cost = () => { const c = costOf(tool, st.model, st.duration, tool === 'video' || tool === 'image' || tool === 'i2v' ? st.takes : 1); $('#costL').textContent = `Costs ${c} credits`; $('#gen').disabled = c > S.me.credits; $('#err').innerHTML = c > S.me.credits ? `Not enough credits. <a href="#/pricing" style="text-decoration:underline">Top up</a>` : ''; return c; };
  cost();
  let filter = 'tool';
  const load = async () => {
    if (!location.hash.startsWith('#/create/' + tool)) return;
    const { jobs } = await api('GET', '/api/jobs' + (filter === 'tool' ? '?tool=' + tool : ''));
    $('#jobs').innerHTML = jobs.length ? jobs.map(jobCard).join('') : `<div class="empty" style="grid-column:1/-1"><b>Nothing here yet</b>Your takes show up here as they render. Failed takes are refunded automatically.</div>`;
    bindJobs($('#jobs'), jobs, load);
    pollWhilePending(jobs, load);
    $('#haveL').textContent = S.me.credits; if ($('#credN')) $('#credN').textContent = S.me.credits;
  };
  $$('#fseg button').forEach((b) => b.onclick = () => { $$('#fseg button').forEach((x) => x.classList.toggle('on', x === b)); filter = b.dataset.f; load(); });
  const generate = async () => {
    const prompt = $('#pr') ? $('#pr').value.trim() : '';
    if (['i2v', 'lipsync', 'motion', 'upscale'].includes(tool) && !st.file) { $('#err').textContent = 'Upload a file first.'; return; }
    if (['video', 'image', 'avatar'].includes(tool) && !prompt) { $('#err').textContent = tool === 'avatar' ? 'Write the script first.' : 'Write a prompt first.'; return; }
    $('#gen').disabled = true; $('#err').textContent = '';
    try {
      await api('POST', '/api/generate', { tool, prompt, model: st.model, aspect: st.aspect, duration: st.duration, takes: ['video', 'image', 'i2v'].includes(tool) ? st.takes : 1, preset: st.preset || ($('#ps') && $('#ps').value) || null, meta: { file: st.file, file2: st.file2, opt: st.opt, face: st.face, voice: $('#vo') && $('#vo').value, fileData: st.fileData || undefined } });
      await refreshMe(); toast('Rendering started'); cost(); load();
    } catch (e) { $('#err').innerHTML = esc(e.message) + (e.status === 402 ? ' <a href="#/pricing" style="text-decoration:underline">Top up</a>' : ''); }
    $('#gen').disabled = false;
  };
  $('#gen').onclick = generate;
  load();
  if (q.get('auto') && $('#pr') && $('#pr').value) { history.replaceState(null, '', location.hash.replace(/&?auto=1/, '')); generate(); }
};

/* ---- ads studio ---- */
PAGES.ads = async (_, q) => {
  $('#view').innerHTML = `<div class="wrap" style="padding-top:36px"><div class="grid" style="grid-template-columns:440px 1fr;gap:28px;align-items:start">
  <div class="panel" style="padding:28px;position:sticky;top:84px"><div class="eyebrow">Ads Studio</div><h1 class="h1" style="font-size:38px;margin-top:12px">Paste a link.<br><span class="gtext">Get 12 ads back.</span></h1>
  <p class="sub">We read your page, write the hooks, cast the creators and render every format. You pick the winners.</p>
  <form id="af"><label class="lb">Product link</label><div class="row"><input class="in" id="au" placeholder="yourstore.com/products/glow-serum"></div>
  <label class="lb">How many ads</label><div class="pills" id="an"><button type="button" data-v="4">4</button><button type="button" data-v="8">8</button><button type="button" data-v="12" class="on">12</button></div>
  <label class="lb">Formats we mix</label><div class="row" style="flex-wrap:wrap;gap:6px">${['UGC review', 'Unboxing', 'Before / after', 'Founder story', 'Street interview', 'Product demo', 'POV', 'Testimonial'].map((f) => `<span class="chip">${f}</span>`).join('')}</div>
  <div class="cost" style="margin-top:18px"><span id="acost"></span><span>You have <b id="ahave">${S.me ? S.me.credits : 0}</b></span></div><button class="btn pri lg" style="width:100%">Make ads</button><div class="err" id="aerr"></div></form>
  <div class="grid" style="grid-template-columns:repeat(3,1fr);gap:8px;margin-top:18px">${[['12', 'ads per link'], ['~3 min', 'to first batch'], ['9:16 + 1:1', 'every format']].map(([a, b]) => `<div class="panel" style="padding:12px;border-radius:12px"><b style="font-size:17px">${a}</b><div class="sub" style="font-size:12px">${b}</div></div>`).join('')}</div></div>
  <div id="abatches"></div></div></div>${footer()}`;
  let n = 12; const per = costOf('ugc', 'seedance-2.5', 5, 1);
  const c = () => { $('#acost').textContent = `Costs ${n * per} credits`; }; c();
  $$('#an button').forEach((b) => b.onclick = () => { $$('#an button').forEach((x) => x.classList.toggle('on', x === b)); n = +b.dataset.v; c(); });
  if (q.get('url')) $('#au').value = q.get('url');
  const load = async () => {
    if (!location.hash.startsWith('#/ads')) return;
    if (!S.me) { $('#abatches').innerHTML = `<div class="panel empty"><b>Log in to see your ad sets</b><a class="btn pri" href="#/signup" style="margin-top:12px">Generate free</a></div>`; return; }
    const { jobs } = await api('GET', '/api/jobs?tool=ugc');
    const batches = {}; jobs.forEach((j) => (batches[j.batch] = batches[j.batch] || []).push(j));
    const keys = Object.keys(batches);
    $('#abatches').innerHTML = keys.length ? keys.map((b) => { const js = batches[b].sort((x, y) => x.created - y.created); const done = js.filter((j) => j.status === 'done').length; return `<div style="margin-bottom:34px"><div class="sechead"><div><div style="font-size:18px;font-weight:600">${esc((js[0].meta && js[0].meta.product) || 'Ad set')}</div><div class="sub" style="font-size:12.5px">${esc((js[0].meta && js[0].meta.url) || '')} · ${done}/${js.length} ready · ${ago(js[0].created)}</div></div><button class="btn gho sm" data-dlall="${b}">${svg('dl', 14)}Download ready</button></div><div class="jobs" style="grid-template-columns:repeat(4,1fr)">${js.map(jobCard).join('')}</div></div>`; }).join('')
      : `<div class="panel empty"><b>No ad sets yet</b>Paste a product link on the left. Your ads render here, one by one.</div>`;
    bindJobs($('#abatches'), jobs, load);
    $$('[data-dlall]').forEach((x) => x.onclick = () => batches[x.dataset.dlall].filter((j) => j.status === 'done').forEach(download));
    pollWhilePending(jobs, load);
  };
  $('#af').onsubmit = async (e) => {
    e.preventDefault(); if (needLogin('#/ads?url=' + encodeURIComponent($('#au').value))) return;
    try { const r = await api('POST', '/api/ads', { url: $('#au').value || 'yourstore.com/products/glow-serum', count: n }); toast(`Writing ${r.ids.length} ads for ${r.product}`); await refreshMe(); $('#ahave').textContent = S.me.credits; load(); } catch (er) { $('#aerr').innerHTML = esc(er.message) + (er.status === 402 ? ' <a href="#/pricing" style="text-decoration:underline">Top up</a>' : ''); }
  };
  load();
};

/* ---- presets ---- */
PAGES.presets = async () => {
  const cats = [['all', 'All'], ['camera', 'Camera moves'], ['effects', 'Effects'], ['transitions', 'Transitions'], ['styles', 'Styles'], ['trends', 'Trends']];
  $('#view').innerHTML = `<div class="wrap" style="padding-top:40px"><div class="eyebrow">Presets</div><h1 class="h1" style="margin-top:10px">One click, <span class="gtext">the shot you meant.</span></h1><p class="sub">Camera moves, effects and trends that drop into any prompt.</p>
  <div class="sechead" style="margin-top:24px"><div class="seg" id="cs">${cats.map(([c, l], k) => `<button data-c="${c}" class="${k ? '' : 'on'}">${l}</button>`).join('')}</div><div class="row" style="margin-left:auto;width:280px"><input class="in" id="qs" placeholder="Search presets" style="height:38px"></div></div>
  <div class="grid" id="pg" style="grid-template-columns:repeat(6,1fr)"></div></div>${footer()}`;
  let cat = 'all';
  const draw = () => { const s = $('#qs').value.toLowerCase(); const ps = S.cat.presets.filter((p) => (cat === 'all' || p.cat === cat) && p.name.toLowerCase().includes(s));
    $('#pg').innerHTML = ps.length ? ps.map((p) => `<a href="#/create/video?preset=${p.id}">${mcard(p.media, `<span class="tag">${p.cat.toUpperCase()}</span>${p.hot ? '<span class="badge hot" style="position:absolute;right:10px;top:10px;z-index:2">Hot</span>' : ''}<div class="bot"><span class="tt">${p.name}</span><span class="use">Use</span></div>`, 'height:290px')}</a>`).join('') : `<div class="empty" style="grid-column:1/-1"><b>No presets match</b>Try another word.</div>`; hoverPlay($('#pg')); };
  $$('#cs button').forEach((b) => b.onclick = () => { $$('#cs button').forEach((x) => x.classList.toggle('on', x === b)); cat = b.dataset.c; draw(); });
  $('#qs').oninput = draw; draw();
};

/* ---- community ---- */
PAGES.community = async () => {
  const cats = ['all', 'ugc', 'cinematic', 'dance', 'product', 'fashion'];
  $('#view').innerHTML = `<div class="wrap" style="padding-top:40px"><div class="eyebrow">Community</div><h1 class="h1" style="margin-top:10px">Made on <span class="gtext">Motion Labs.</span></h1><p class="sub">Like what you see? Hit Recreate and the prompt and model load for you.</p>
  <div class="sechead" style="margin-top:24px"><div class="row" id="cf" style="gap:6px">${cats.map((c, k) => `<button class="chip ${k ? '' : 'on'}" data-c="${c}">${c === 'ugc' ? 'UGC' : c[0].toUpperCase() + c.slice(1)}</button>`).join('')}</div><div class="seg" id="so" style="margin-left:auto"><button class="on" data-s="top">Trending</button><button data-s="new">New</button></div></div>
  <div class="masonry" id="cm"></div></div>${footer()}`;
  let cat = 'all', sort = 'top';
  const load = async () => { const { posts } = await api('GET', `/api/community?cat=${cat}&sort=${sort}`); $('#cm').innerHTML = posts.length ? communityCols(posts) : `<div class="empty" style="grid-column:1/-1"><b>Nothing in this category yet</b>Share a take from your library to be first.</div>`; bindCommunity($('#cm'), posts); };
  $$('#cf button').forEach((b) => b.onclick = () => { $$('#cf button').forEach((x) => x.classList.toggle('on', x === b)); cat = b.dataset.c; load(); });
  $$('#so button').forEach((b) => b.onclick = () => { $$('#so button').forEach((x) => x.classList.toggle('on', x === b)); sort = b.dataset.s; load(); });
  load();
};

/* ---- models ---- */
PAGES.models = async () => {
  const media = { 'seedance-2.5': '50423', 'kling-4.0': '33899', veo: '35540', 'wan-3.0': '44542', 'nano-banana': '805', 'gpt-image': '810', elevenlabs: '2948' };
  $('#view').innerHTML = `<div class="wrap" style="padding-top:40px"><div class="eyebrow">Models</div><h1 class="h1" style="margin-top:10px">Every top model, <span class="gtext">one credit balance.</span></h1><p class="sub">New models are added as they launch, on every plan.</p>
  <div class="grid" style="grid-template-columns:repeat(4,1fr);margin-top:26px">${S.cat.models.map((m) => `<div class="panel" style="overflow:hidden">${mcard(media[m.id], `<span class="tag">${m.kind.toUpperCase()}</span>`, 'height:200px;border-radius:0;border:0')}<div style="padding:18px"><div class="row"><b style="font-size:17px">${m.name}</b><span class="badge" style="margin-left:auto">${m.tag}</span></div>
  <div style="margin-top:10px">${[['Type', m.kind], ['Max length', m.max ? m.max + 's' : '-'], ['Resolution', m.res || '-'], ['Credits', m.kind === 'video' ? (m.flat ? costOf('video', m.id, 8, 1) + ' per clip' : costOf('video', m.id, 5, 1) + ' per 5s') : costOf('image', m.id, 5, 1) + ' each']].map(([k, v]) => `<div class="kv">${k}<b>${v}</b></div>`).join('')}</div>
  <a class="btn gho" style="width:100%;margin-top:14px" href="#/create/${m.kind === 'image' ? 'image' : m.kind === 'audio' ? 'lipsync' : 'video'}?model=${m.id}">Try ${m.name}</a></div></div>`).join('')}</div></div>${footer()}`;
  hoverPlay();
};

/* ---- studios ---- */
PAGES.studios = async () => {
  const st = [['9582', 'Short Drama Studio', 'Write a scene, get a directed episode with consistent characters.', '#/create/video?preset=film-35mm', 'Start a scene'],
    ['50420', 'UGC Ads Studio', 'Product link in, ten ad variations out.', '#/ads', 'Make ads'],
    ['805', 'Editing Room', 'Change the angle, light and camera on any shot.', '#/create/upscale', 'Open Editing Room'],
    ['21546', 'Human Finish', 'A real editor grades, cuts and adds captions to your best take.', '#/library', 'Pick a take']];
  $('#view').innerHTML = `<div class="wrap" style="padding-top:40px"><div class="eyebrow">Studios</div><h1 class="h1" style="margin-top:10px">Studios built for <span class="gtext">one job each.</span></h1>
  <div class="grid" style="grid-template-columns:repeat(2,1fr);gap:18px;margin-top:26px">${st.map(([n, t, s, u, c]) => `<div class="panel" style="overflow:hidden">${mcard(n, `<div class="bot"><div><div class="mono" style="font-size:11px;color:var(--sky)">MOTION LABS</div><div style="font-size:34px;font-weight:600;letter-spacing:-.03em">${t.replace(' Studio', '')}</div></div></div>`, 'height:300px;border-radius:0;border:0')}<div class="row" style="padding:18px 20px"><div><b style="font-size:16px">${t}</b><div class="sub" style="font-size:13.5px">${s}</div></div><a class="btn pri" style="margin-left:auto" href="${u}">${c}</a></div></div>`).join('')}</div>
  <div class="sechead sec"><h2 class="h2">Every tool</h2></div><div class="grid" style="grid-template-columns:repeat(4,1fr)">${Object.entries(TOOLMETA).map(([k, t]) => `<a href="${k === 'ugc' ? '#/ads' : '#/create/' + k}" class="panel tile">${icoBox(...t.icon)}<div class="tb"><b>${t.name}</b><span>${t.sub}</span></div></a>`).join('')}</div></div>${footer()}`;
  hoverPlay();
};

/* ---- pricing ---- */
PAGES.pricing = async () => {
  let yearly = false;
  const faq = [['Who owns the videos I make?', 'You do. Every paid plan includes full commercial rights, including paid ads.'], ['What if a take fails or looks wrong?', 'Failed takes are refunded automatically. You only pay for takes that finish.'], ['Which models are included?', 'Every model on the page, on every plan. New models are added as they launch.'], ['How does Human Finish work?', 'Send your best take to a vetted editor. They grade, cut and add captions, usually within [X] hours.'], ['Do credits roll over?', 'Monthly credits reset each cycle. Top-up credits never expire.'], ['Can I cancel anytime?', 'Yes. Cancel in one click from your account. Unused credits stay until the period ends.']];
  const draw = () => {
    $('#plans').innerHTML = S.cat.plans.map((p) => { const price = yearly ? Math.round(p.month * 0.7) : p.month; const cur = S.me && S.me.plan === p.id;
      return `<div class="panel plan ${p.popular ? 'pop' : ''}"><div class="row"><b style="font-size:17px">${p.name}</b>${p.popular ? '<span class="badge hot" style="margin-left:auto">Most popular</span>' : ''}</div><div style="margin-top:14px"><span class="pr">$${price}</span><span class="sub"> / month</span></div><div class="sub" style="font-size:13px">${yearly && p.month ? `$${price * 12} billed yearly` : p.month ? 'Billed monthly' : 'No card needed'}</div>
      <button class="btn ${p.popular ? 'pri' : 'gho'}" style="width:100%;margin-top:18px" data-plan="${p.id}" ${cur ? 'disabled' : ''}>${cur ? 'Current plan' : p.id === 'free' ? 'Start free' : 'Get ' + p.name}</button><ul>${p.feats.map((f) => `<li>${f}</li>`).join('')}</ul></div>`; }).join('');
    $$('[data-plan]').forEach((b) => b.onclick = async () => { if (b.dataset.plan === 'free') return go(S.me ? '#/create/video' : '#/signup'); if (needLogin('#/pricing')) return; try { S.me = (await api('POST', '/api/billing/checkout', { plan: b.dataset.plan, yearly })).user; toast(`You're on ${b.dataset.plan[0].toUpperCase() + b.dataset.plan.slice(1)}. Credits added.`); renderNav(); draw(); } catch (e) { toast(e.message, 'bad'); } });
  };
  $('#view').innerHTML = `<div class="wrap" style="padding-top:40px;text-align:center"><div class="eyebrow">Pricing</div><h1 class="h1" style="margin-top:10px">Start free. <span class="gtext">Scale when it works.</span></h1><p class="sub">Every plan gets every model. Failed takes are always refunded.</p>
  <div class="seg" id="bill" style="margin-top:16px"><button class="on" data-y="0">Monthly</button><button data-y="1">Yearly · save 30%</button></div></div>
  <div class="wrap"><div class="grid" id="plans" style="grid-template-columns:repeat(4,1fr);margin-top:26px"></div><p class="sub" style="text-align:center;font-size:12.5px;margin-top:12px">${esc(S.cat.priceNote)}</p>
  <div class="sec"><div class="panel row" style="padding:24px 28px"><div><b style="font-size:17px">Need more credits this month?</b><div class="sub" style="font-size:13.5px">Top-ups never expire.</div></div><div class="row" style="margin-left:auto">${Object.entries(S.cat.topups || { 200: 4, 500: 10, 1500: 27 }).map(([n, usd]) => `<button class="btn gho" data-top="${n}">+${n} credits · $${usd}</button>`).join('')}</div></div></div>
  <div class="sec grid" style="grid-template-columns:380px 1fr;gap:40px"><div><div class="eyebrow">FAQ</div><h2 class="h1" style="font-size:38px;margin-top:10px">Before you<br><span class="gtext">sign up.</span></h2><p class="sub">Still stuck? <a href="#/enterprise" style="text-decoration:underline">Talk to a person.</a></p></div><div>${faq.map(([q, a], k) => `<details class="faq panel" ${k ? '' : 'open'}><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></div></div>${footer()}`;
  $$('#bill button').forEach((b) => b.onclick = () => { $$('#bill button').forEach((x) => x.classList.toggle('on', x === b)); yearly = b.dataset.y === '1'; draw(); });
  $$('[data-top]').forEach((b) => b.onclick = async () => { if (needLogin('#/pricing')) return; try { S.me = (await api('POST', '/api/billing/topup', { amount: +b.dataset.top })).user; renderNav(); toast(`${b.dataset.top} credits added`); } catch (e) { toast(e.message, 'bad'); } });
  draw();
};

/* ---- library ---- */
PAGES.library = async () => {
  if (needLogin()) return;
  $('#view').innerHTML = `<div class="wrap" style="padding-top:36px"><div class="sechead"><div><h1 class="h1" style="font-size:34px">Library</h1><p class="sub" style="margin:6px 0 0">Every take you made. Click one to download, share or send to Human Finish.</p></div><a class="btn pri" href="#/create/video">${svg('spark', 15, 2, '#fff')}New video</a></div>
  <div class="row" id="lf" style="gap:6px;margin-bottom:18px"><button class="chip on" data-t="">All</button>${Object.entries(TOOLMETA).map(([k, t]) => `<button class="chip" data-t="${k}">${t.name}</button>`).join('')}</div><div class="jobs" id="lj" style="grid-template-columns:repeat(6,1fr)"></div></div>`;
  let t = '';
  const load = async () => { if (!location.hash.startsWith('#/library')) return; const { jobs } = await api('GET', '/api/jobs' + (t ? '?tool=' + t : '')); $('#lj').innerHTML = jobs.length ? jobs.map(jobCard).join('') : `<div class="empty panel" style="grid-column:1/-1"><b>No takes yet</b>Make your first video. It takes about a minute.<br><a class="btn pri" href="#/create/video" style="margin-top:14px">Create video</a></div>`; bindJobs($('#lj'), jobs, load); pollWhilePending(jobs, load); };
  $$('#lf button').forEach((b) => b.onclick = () => { $$('#lf button').forEach((x) => x.classList.toggle('on', x === b)); t = b.dataset.t; load(); });
  load();
};

/* ---- auth ---- */
const authPage = (mode) => async () => {
  if (S.me) return go('#/create/video');
  const sign = mode === 'signup';
  $('#view').innerHTML = `<div class="panel auth"><div class="logo" style="justify-content:center">${WORD(30)}</div>
  <h1 class="h1" style="font-size:28px;text-align:center;margin-top:18px">${sign ? 'Make your first video free' : 'Welcome back'}</h1><p class="sub" style="text-align:center;font-size:14px">${sign ? '120 credits on sign up. No card.' : 'Log in to your studio.'}</p>
  <form id="af">${sign ? '<label class="lb">Name</label><input class="in" id="an" autocomplete="name">' : ''}<label class="lb">Email</label><input class="in" id="ae" type="email" autocomplete="email" required><label class="lb">Password</label><input class="in" id="ap" type="password" autocomplete="${sign ? 'new-password' : 'current-password'}" required ${sign ? 'minlength="8"' : ''}>
  ${sign ? '<label class="agree"><input type="checkbox" id="ag" required><span>I am 18 or older and agree to the <a href="#/legal/terms" target="_blank">Terms</a>, <a href="#/legal/privacy" target="_blank">Privacy Policy</a> and <a href="#/legal/acceptable-use" target="_blank">Acceptable Use Policy</a>.</span></label>' : ''}<button class="btn pri lg" style="width:100%;margin-top:18px">${sign ? 'Create account' : 'Log in'}</button><div class="err" id="aerr"></div></form>
  <p class="sub" style="text-align:center;font-size:13.5px;margin:6px 0 0">${sign ? 'Have an account? <a href="#/login" style="text-decoration:underline">Log in</a>' : 'New here? <a href="#/signup" style="text-decoration:underline">Create an account</a>'}</p></div>`;
  $('#af').onsubmit = async (e) => {
    e.preventDefault();
    try { S.me = (await api('POST', '/api/auth/' + mode, { name: $('#an') && $('#an').value, email: $('#ae').value, password: $('#ap').value, agree: !!($('#ag') && $('#ag').checked) })).user; renderNav(); toast(sign ? '120 free credits added' : 'Logged in'); const n = sessionStorage.next; delete sessionStorage.next; go(n && !n.includes('login') && !n.includes('signup') ? n : '#/create/video'); }
    catch (er) { $('#aerr').textContent = er.message; }
  };
};
PAGES.login = authPage('login');
PAGES.signup = authPage('signup');

/* ---- account ---- */
PAGES.account = async () => {
  if (needLogin()) return;
  const [{ rows }, { keys }] = await Promise.all([api('GET', '/api/ledger'), api('GET', '/api/keys')]);
  const plan = S.cat.plans.find((p) => p.id === S.me.plan);
  $('#view').innerHTML = `<div class="wrap" style="padding-top:36px"><h1 class="h1" style="font-size:34px">Account</h1>
  <div class="grid" style="grid-template-columns:1fr 1fr;margin-top:22px;gap:16px">
  <div class="panel" style="padding:22px"><b>Profile</b><label class="lb">Name</label><div class="row"><input class="in" id="nm" value="${esc(S.me.name)}"><button class="btn gho" id="sv">Save</button></div><label class="lb">Email</label><input class="in" value="${esc(S.me.email)}" disabled><button class="btn gho" style="margin-top:18px" id="lo">Log out</button></div>
  <div class="panel" style="padding:22px"><b>Plan and credits</b><div style="margin-top:12px">${[['Plan', plan.name], ['Credits left', S.me.credits], ['Monthly credits', plan.credits], ['Member since', new Date(S.me.created).toLocaleDateString()]].map(([k, v]) => `<div class="kv">${k}<b>${v}</b></div>`).join('')}</div><div class="row" style="margin-top:16px"><a class="btn pri" href="#/pricing">Change plan</a><a class="btn gho" href="#/pricing">Top up</a></div></div></div>
  <div class="panel" style="padding:22px;margin-top:16px"><div class="row"><b>API keys</b><span class="sub" style="font-size:13px">Use them with the API and the MCP server. Creator and Studio plans.</span><button class="btn gho sm" style="margin-left:auto" id="nk">New key</button></div><div id="kshow"></div>
  <table class="t" style="margin-top:10px"><tr><th>Label</th><th>Key</th><th>Created</th><th></th></tr>${keys.map((k) => `<tr><td>${esc(k.label)}</td><td class="mono">${k.prefix}…</td><td>${new Date(k.created).toLocaleDateString()}</td><td style="text-align:right"><button class="btn sm gho" data-rk="${k.id}">Revoke</button></td></tr>`).join('') || '<tr><td colspan="4" class="sub">No keys yet.</td></tr>'}</table></div>
  <div class="panel" style="padding:22px;margin-top:16px"><b>Credit history</b><table class="t" style="margin-top:10px"><tr><th>What</th><th>When</th><th style="text-align:right">Credits</th></tr>${rows.map((r) => `<tr><td>${esc(r.reason)}</td><td>${ago(r.created)}</td><td style="text-align:right" class="${r.delta > 0 ? 'ok' : ''}">${r.delta > 0 ? '+' : ''}${r.delta}</td></tr>`).join('')}</table></div>
  <div class="panel danger" style="padding:22px;margin-top:16px"><div class="row"><div><b>Delete account</b><div class="sub" style="font-size:13px">Removes your profile, generations, Community posts, API keys and credit history. This cannot be undone. <a href="#/legal/privacy" style="text-decoration:underline">Privacy Policy</a></div></div><button class="btn gho" style="margin-left:auto" id="del">Delete account</button></div></div></div>${footer()}`;
  $('#del').onclick = async () => { const pw = prompt('Type your password to delete your account for good.'); if (!pw) return; try { await api('POST', '/api/me/delete', { password: pw }); S.me = null; renderNav(); toast('Your account was deleted'); go('#/'); } catch (e) { toast(e.message, 'bad'); } };
  $('#sv').onclick = async () => { S.me = (await api('PATCH', '/api/me', { name: $('#nm').value })).user; renderNav(); toast('Saved'); };
  $('#lo').onclick = async () => { await api('POST', '/api/auth/logout', {}); S.me = null; renderNav(); go('#/'); };
  $('#nk').onclick = async () => { try { const { key } = await api('POST', '/api/keys', { label: prompt('Label for this key', 'Default') || 'Default' }); await PAGES.account(); $('#kshow').innerHTML = `<pre class="code" style="margin-top:12px">${key}</pre><p class="sub" style="font-size:12.5px">Copy it now. You will not see it again.</p>`; } catch (e) { toast(e.message, 'bad'); } };
  $$('[data-rk]').forEach((b) => b.onclick = async () => { if (!confirm('Revoke this key? Apps using it stop working.')) return; await api('DELETE', '/api/keys/' + b.dataset.rk); PAGES.account(); });
};

/* ---- developers ---- */
PAGES.developers = async () => {
  const origin = location.origin;
  $('#view').innerHTML = `<div class="wrap" style="padding-top:40px"><div class="eyebrow">API and MCP</div><h1 class="h1" style="margin-top:10px">Generate video <span class="gtext">from code or Claude.</span></h1><p class="sub">Same models, same credits, same refunds. Create a key in <a href="#/account" style="text-decoration:underline">Account</a>.</p>
  <div class="grid" style="grid-template-columns:1fr 1fr;gap:16px;margin-top:26px">
  <div class="panel" style="padding:22px"><b>1. Start a generation</b><pre class="code" style="margin-top:12px">curl ${origin}/v1/generations \\
  -H "Authorization: Bearer ml_..." \\
  -H "Content-Type: application/json" \\
  -d '{"tool":"video","model":"seedance-2.5",
       "prompt":"Latte art pour for a cafe ad",
       "aspect":"9:16","duration":5,"takes":2}'</pre><p class="sub" style="font-size:13px">Returns <span class="mono">{ batch, ids, cost }</span>.</p></div>
  <div class="panel" style="padding:22px"><b>2. Poll until done</b><pre class="code" style="margin-top:12px">curl ${origin}/v1/generations/ID \\
  -H "Authorization: Bearer ml_..."

{ "status": "rendering", "progress": 64,
  "eta": 5, "media": null }</pre><p class="sub" style="font-size:13px">Status goes queued, rendering, done. Failed takes are refunded.</p></div>
  <div class="panel" style="padding:22px;grid-column:span 2"><b>Motion Labs MCP for Claude</b><p class="sub" style="font-size:13.5px">Add this to your Claude MCP config. Then ask Claude for a video and it renders here.</p><pre class="code">{
  "mcpServers": {
    "motionlabs": {
      "url": "${origin}/v1",
      "headers": { "Authorization": "Bearer ml_..." }
    }
  }
}</pre></div></div>
  <div class="panel" style="padding:22px;margin-top:16px"><b>Tools</b><table class="t" style="margin-top:8px"><tr><th>tool</th><th>What it does</th></tr>${Object.entries(TOOLMETA).map(([k, t]) => `<tr><td class="mono">${k}</td><td>${t.name}: ${t.sub}</td></tr>`).join('')}</table></div></div>${footer()}`;
};

/* ---- enterprise ---- */
PAGES.enterprise = async () => {
  $('#view').innerHTML = `<div class="wrap" style="padding-top:40px"><div class="grid" style="grid-template-columns:1fr 460px;gap:40px;align-items:start"><div><div class="eyebrow">Enterprise</div><h1 class="h1" style="margin-top:10px">Video for every brand<br><span class="gtext">your team runs.</span></h1><p class="sub">Shared credits, seats and roles, invoicing, and an editor desk for the takes that matter.</p>
  <div class="grid" style="grid-template-columns:1fr 1fr;margin-top:24px">${[['Team seats and roles', 'Admins, editors and viewers.'], ['Shared credit pool', 'One balance, limits per seat.'], ['API and MCP', 'Generate from your own tools.'], ['Dedicated editor desk', 'Human Finish on a set turnaround.'], ['Invoicing', 'Pay yearly by invoice.'], ['Brand kits', 'Logos, fonts and voices locked in.']].map(([a, b]) => `<div class="panel" style="padding:18px"><b>${a}</b><div class="sub" style="font-size:13.5px">${b}</div></div>`).join('')}</div></div>
  <form class="panel" style="padding:26px" id="ef"><b style="font-size:18px">Talk to sales</b><label class="lb">Name</label><input class="in" id="en" required><label class="lb">Work email</label><input class="in" id="ee" type="email" required><label class="lb">Company</label><input class="in" id="ec"><label class="lb">What do you need?</label><textarea class="in" id="em" rows="4"></textarea><button class="btn pri lg" style="width:100%;margin-top:18px">Send</button><div class="err" id="eerr"></div></form></div></div>${footer()}`;
  $('#ef').onsubmit = async (e) => { e.preventDefault(); try { await api('POST', '/api/contact', { name: $('#en').value, email: $('#ee').value, company: $('#ec').value, msg: $('#em').value }); $('#ef').innerHTML = '<b style="font-size:18px">Thanks. We will reply within one working day.</b>'; } catch (er) { $('#eerr').textContent = er.message; } };
};

/* ---- learn ---- */
PAGES.learn = async () => {
  const g = [['50420', 'Write a UGC hook that stops the scroll', 'ugc', '#/ads'], ['52427', 'Camera moves: when to use FPV vs orbit', 'camera', '#/presets'], ['9101', 'Talking avatars that do not look fake', 'avatar', '#/create/avatar'], ['805', 'Relight a bad shot in one pass', 'finish', '#/create/upscale'], ['33896', 'Motion Control: copy a dance step by step', 'motion', '#/create/motion'], ['35540', 'Prompt recipes for product B-roll', 'video', '#/create/video']];
  $('#view').innerHTML = `<div class="wrap" style="padding-top:40px"><div class="eyebrow">Learn</div><h1 class="h1" style="margin-top:10px">Guides and <span class="gtext">prompt recipes.</span></h1><p class="sub">Short reads, each ending in a tool you can open.</p>
  <div class="grid" style="grid-template-columns:repeat(3,1fr);gap:18px;margin-top:26px">${g.map(([n, t, c, u]) => `<a href="${u}" class="panel" style="overflow:hidden;display:block">${mcard(n, `<span class="tag">${c.toUpperCase()}</span>`, 'height:220px;border-radius:0;border:0')}<div style="padding:18px"><b style="font-size:16px">${t}</b><div class="sub" style="font-size:13px;margin-top:6px">5 min read · Open the tool ${svg('arrow', 12)}</div></div></a>`).join('')}</div></div>${footer()}`;
  hoverPlay();
};

/* ---- legal ---- */
// Platform policies, aligned with the Motion Labs agency policies (motionlabs.agency/privacy-policy, /terms-of-service).
const ENTITY = 'SYNTIXIS LABS PRIVATE LIMITED, operating under the brand name Motion Labs';
const MAIL = 'marketing@motionlabs.agency';
const UPDATED = 'December 13, 2026';
const LEGAL = {
  terms: ['Terms of Service', [
    ['', [`These Terms govern your use of the Motion Labs studio, API and MCP server (the "Platform"), run by ${ENTITY} ("Motion Labs", "we", "us"), a company incorporated in India. By creating an account or using the Platform you agree to these Terms, our <a href="#/legal/privacy">Privacy Policy</a>, our <a href="#/legal/acceptable-use">Acceptable Use Policy</a> and our <a href="#/legal/refunds">Credits and Refunds Policy</a>. If you use the Platform for a company, you confirm you can bind that company.`,
      'Agency services (strategy, campaigns, production under a Statement of Work) stay governed by the Motion Labs agency Terms of Service and the signed SOW. Where they conflict with these Terms, the SOW wins.']],
    ['1. Accounts', ['You must be at least 18 years old, give accurate details and keep your password safe. You are responsible for everything done with your account and your API keys. Tell us at once if you think someone else has access.']],
    ['2. The Platform', ['Motion Labs gives you one place to create video, images and audio with third party AI models (for example Seedance, Kling, Veo, Wan, Nano Banana and GPT Image) through our model partners. Models, prices and features can change, and a model can be removed if a provider withdraws it. We do not guarantee that any output will meet your needs or that the Platform will run without interruption.']],
    ['3. Credits and plans', ['Generations cost credits, shown before you press Generate. Plans and top ups are described on the <a href="#/pricing">Pricing</a> page. Fees are exclusive of applicable taxes, including GST. Refunds follow the <a href="#/legal/refunds">Credits and Refunds Policy</a>.']],
    ['4. Your content and outputs', ['You keep ownership of the prompts, images and files you upload ("Inputs"). You give us a limited licence to process Inputs only to run the Platform for you.',
      'Subject to these Terms and the terms of the model providers, you own the videos, images and audio you generate ("Outputs") and may use them commercially. AI output may not be unique: other users can receive similar results. You are responsible for checking that Outputs are lawful and do not infringe anyone\'s rights before you publish them.',
      'If you share an Output to Community, you allow other users to view it and to use its prompt and settings as a starting point. You can remove it at any time by deleting it from your Library.']],
    ['5. AI-generated content', ['Outputs are synthetically generated. Do not present them as real footage of real events or people. Where the law or an advertising platform requires it (including the Information Technology Rules in India, ASCI guidelines and the ad policies of Meta, Google, TikTok and others), you must label Outputs as AI generated and must not remove any label, watermark or metadata that identifies them as such.']],
    ['6. Acceptable use', ['You must follow the <a href="#/legal/acceptable-use">Acceptable Use Policy</a>. We may refuse a prompt, remove content, or suspend or close an account that breaks it, and we may report illegal content to the authorities.']],
    ['7. API and MCP', ['API keys are personal to your account. Do not share them, resell access or use the API to build a competing service without written permission. We may apply rate limits.']],
    ['8. Third party providers', ['Generations are processed by third party model providers and infrastructure partners. Their terms and usage policies also apply to your use of their models. We are not responsible for their outages or policy changes.']],
    ['9. Intellectual property', ['The Platform, its software, design, presets and brand remain the property of Motion Labs. Sample footage in the interface is licensed from Mixkit.']],
    ['10. Limitation of liability', ['To the maximum extent permitted by law, our total liability for any claim relating to the Platform will not exceed the fees you paid us in the three (3) months before the claim, and we are not liable for indirect, incidental, consequential or punitive damages, including loss of profits, data or reputation. Nothing here limits liability that cannot be excluded under Indian law.']],
    ['11. Suspension and termination', ['You can delete your account at any time from the <a href="#/account">Account</a> page. We may suspend or close accounts for breach of these Terms, non payment, fraud or legal risk. Sections on content, intellectual property and liability survive termination.']],
    ['12. Governing law and disputes', ['These Terms are governed by the laws of India. The parties will first try to resolve any dispute in good faith. If it is not resolved within 30 days, it will be referred to arbitration under the Arbitration and Conciliation Act, 1996, seated in India, in English.']],
    ['13. Changes', ['We may update these Terms. We will give at least 14 days notice of material changes by email or a notice on the Platform. Continued use after the effective date means you accept the update.']],
    ['14. Contact', [`Motion Labs, a brand of SYNTIXIS LABS PRIVATE LIMITED, India. Email: <a href="mailto:${MAIL}">${MAIL}</a>`]]]],
  privacy: ['Privacy Policy', [
    ['', [`This Policy explains how ${ENTITY} handles personal data on the Motion Labs Platform, under the Information Technology Act, 2000 and the Digital Personal Data Protection Act, 2023. It sits alongside the Motion Labs agency Privacy and Data Use Policy, which covers our agency services.`]],
    ['1. What we collect', ['<b>Account data:</b> name, email address and a securely hashed password (we never store your password itself).', '<b>Content:</b> prompts, uploaded images and files, and the Outputs you generate, plus your Library and Community activity.', '<b>Billing data:</b> your plan, credit balance and credit history. Card details, when payments go live, are handled by our payment provider and never stored by us.', '<b>Technical data:</b> IP address, browser and request logs used for security, rate limiting and troubleshooting.', '<b>Messages:</b> what you send through the Enterprise contact form.']],
    ['2. How we use it', ['To create and secure your account, run generations, keep your Library, charge and refund credits, answer support and sales requests, prevent fraud and abuse, enforce our policies and meet legal obligations. We do not sell personal data, and we do not use your Inputs or Outputs to train our own models.']],
    ['3. Legal basis', ['Performance of our contract with you, our legitimate interests in running a safe service, your consent where we ask for it (you can withdraw it at any time), and compliance with law.']],
    ['4. Who we share it with', ['<b>AI model partners</b> (our generation gateway and the underlying model providers) receive the prompt and files needed for each generation.', '<b>Hosting and infrastructure</b> providers that run the Platform and store data.', '<b>Payment providers</b>, once checkout is live.', '<b>Advisers and authorities</b> where required by law.', 'Each provider may process data outside India. We use providers with recognised data protection standards and share only what each one needs.']],
    ['5. Cookies', ['We use one strictly necessary cookie, <span class="mono">ml_session</span>, to keep you logged in. We do not use advertising or third party analytics cookies, and our fonts are served from our own domain.']],
    ['6. Retention', ['Account data and Library items are kept while your account is open. When you delete your account we remove your profile, sessions, API keys, generations, Community posts and credit history from the Platform. Records we must keep by law (such as tax and accounting records, typically 7 years) are kept only as long as required. Files held by model partners expire on their own schedule.']],
    ['7. Your rights', ['You can access and correct your data in your Account, delete your account at any time from the <a href="#/account">Account</a> page, withdraw consent, nominate another person to exercise your rights, and lodge a complaint with the Data Protection Board of India. For anything else, email us and we will respond within the time the law requires.']],
    ['8. Security', ['Connections are encrypted with HTTPS, passwords are hashed with scrypt, sessions use secure, HttpOnly cookies and API keys are stored only as hashes. No system is perfectly secure. If a breach affects your data we will tell you as required by law.']],
    ['9. Children', ['The Platform is for people aged 18 and over. We do not knowingly collect data from children.']],
    ['10. Grievance Officer and contact', [`Grievance Officer / Data Protection contact: SYNTIXIS LABS PRIVATE LIMITED (Brand: Motion Labs), India. Email: <a href="mailto:${MAIL}">${MAIL}</a>. We acknowledge complaints within 24 hours and aim to resolve them within 15 days.`]],
    ['11. Changes', ['We will post updates here and change the date above. Material changes will be notified by email or a notice on the Platform.']]]],
  'acceptable-use': ['Acceptable Use Policy', [
    ['', ['This policy applies to every prompt, upload, Output, Community post and API call on Motion Labs. It also includes the usage policies of the model providers whose models you choose.']],
    ['You must not create, upload or share', ['Any sexual content involving minors, or any content that sexualises minors. We report it to the authorities.', 'Sexual or intimate imagery of a real person without their consent, or explicit sexual content of any kind.', 'Deepfakes or likenesses of real people (including voice) without their permission, or content that impersonates a person, brand or public body.', 'Misleading content about elections, public health, emergencies or news events presented as real.', 'Hate, harassment, threats, or content that promotes violence, terrorism, self harm or discrimination.', 'Content that infringes copyright, trademarks or other rights, including copying a protected character, logo or song you do not have rights to.', 'Content that breaks the law in India or where it will be published, including fraud, scams and illegal products.']],
    ['Ads and commercial use', ['Ads made on Motion Labs must follow ASCI guidelines and the ad policies of the platforms you publish on. Do not make false claims, fake testimonials or fake reviews presented as genuine. Label AI generated ads and avatars where the law or the platform requires it.']],
    ['Platform integrity', ['Do not try to bypass safety filters, probe or attack the service, scrape it, share or resell accounts or API keys, or create accounts in bulk to collect free credits.']],
    ['Enforcement', [`We may block prompts, remove content, withhold credits, and suspend or close accounts that break this policy. Report abuse to <a href="mailto:${MAIL}">${MAIL}</a>.`]]]],
  refunds: ['Credits and Refunds Policy', [
    ['', ['This policy explains how credits, plans and refunds work on the Motion Labs Platform.']],
    ['1. Credits', ['Each generation shows its cost in credits before you start. Credits are taken when a job starts. Credits have no cash value and cannot be transferred.']],
    ['2. Failed generations', ['If a generation fails on our side or at the model provider, its credits are refunded to your balance automatically.']],
    ['3. Plans', ['Plans renew each billing period until you cancel. Cancelling stops the next renewal; you keep your plan and its credits until the period ends. Monthly plan credits reset at each renewal.']],
    ['4. Top ups', ['Top up credits do not expire while your account is open.']],
    ['5. Refunds', ['Payments for credits already used are not refundable. If you bought a plan or top up and have not used any of its credits, you can ask for a refund within 7 days of purchase. Statutory rights under applicable consumer protection law are not affected.']],
    ['6. Free credits', ['Welcome credits are a free trial. They have no cash value, and we may withdraw them where we see abuse, such as multiple accounts.']],
    ['7. Contact', [`Email <a href="mailto:${MAIL}">${MAIL}</a> with your account email for billing questions.`]]]]
};
PAGES.legal = async (which) => {
  const k = LEGAL[which] ? which : 'terms';
  const [title, secs] = LEGAL[k];
  $('#view').innerHTML = `<div class="wrap legal" style="padding-top:40px"><div class="eyebrow">Legal</div><h1 class="h1" style="margin-top:10px">${title}</h1><p class="sub">Last updated ${UPDATED}</p>
  <div class="lgrid"><nav class="lnav">${Object.entries(LEGAL).map(([id, [t]]) => `<a href="#/legal/${id}" class="${id === k ? 'on' : ''}">${t}</a>`).join('')}</nav>
  <article class="panel ldoc">${secs.map(([h, ps]) => `${h ? `<h2>${h}</h2>` : ''}${ps.length > 3 && h ? `<ul>${ps.map((x) => `<li>${x}</li>`).join('')}</ul>` : ps.map((x) => `<p>${x}</p>`).join('')}`).join('')}</article></div></div>${footer()}`;
};

/* ---- admin: home page media ---- */
const SLOTS = {
  car: { title: 'Content cards', sub: 'The five cards under "Any kind of video". The open card plays its clip.', kind: 'video', ratio: '16/10', labels: ['Create Video', 'UGC Ads', 'Motion Control', 'Talking Avatars', 'Relight + Upscale'] },
  fl: { title: 'Studio window', sub: 'The four takes and four recent projects in the hero window.', kind: 'image', ratio: '3/4', labels: ['Take 1', 'Take 2', 'Take 3', 'Take 4', 'Recent 1', 'Recent 2', 'Recent 3', 'Recent 4'] },
  ban: { title: 'Ads Studio banner', sub: 'The two columns of pictures on each side of the banner.', kind: 'image', ratio: '3/4', labels: ['Left 1 top', 'Left 1 bottom', 'Left 2 top', 'Left 2 bottom', 'Left 3 top', 'Left 3 bottom', 'Right 1 top', 'Right 1 bottom', 'Right 2 top', 'Right 2 bottom', 'Right 3 top', 'Right 3 bottom'] }
};
const toJpeg = (src, max = 1600) => new Promise((ok, bad) => {
  const draw = (el, w, h) => { const k = Math.min(1, max / Math.max(w, h)); const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); c.getContext('2d').drawImage(el, 0, 0, c.width, c.height); c.toBlob((b) => (b ? ok(b) : bad(new Error('Could not read that file.'))), 'image/jpeg', 0.88); };
  if (src.type.startsWith('video/')) {
    const v = document.createElement('video'); v.muted = true; v.preload = 'auto'; v.src = URL.createObjectURL(src);
    v.onloadeddata = () => { v.currentTime = Math.min(0.5, (v.duration || 1) / 3); };
    v.onseeked = () => draw(v, v.videoWidth, v.videoHeight); v.onerror = () => bad(new Error('That video cannot be played in the browser. Use an MP4 (H.264).'));
  } else { const i = new Image(); i.onload = () => draw(i, i.naturalWidth, i.naturalHeight); i.onerror = () => bad(new Error('That image cannot be read.')); i.src = URL.createObjectURL(src); }
});
const upload = async (blob, type, extra = '') => {
  const r = await fetch(`/api/admin/upload?type=${type}${extra}`, { method: 'POST', body: blob, credentials: 'same-origin' });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'Upload failed.');
  return j;
};
PAGES.admin = async () => {
  if (needLogin('#/admin')) return;
  if (!S.me.admin) { $('#view').innerHTML = `<div class="empty" style="padding:140px 20px"><b style="font-size:24px">Admins only</b><p>Ask the site owner to add your email to ADMIN_EMAILS.</p><a class="btn pri" href="#/">Go home</a></div>`; return; }
  let lib = await api('GET', '/api/admin/media');
  const slots = () => S.cat.slots || (S.cat.slots = {});
  const defaults = homeDefaults();
  const draw = () => {
    $('#view').innerHTML = `<div class="wrap admin" style="padding-top:40px"><div class="sechead" style="margin-bottom:0"><div><div class="eyebrow">Admin</div><h1 class="h1" style="margin-top:10px">Home page <span class="gtext">media</span></h1><p class="sub">Pick what shows on the home page. Changes go live as soon as you save.</p></div><a class="btn gho" href="#/" style="align-self:flex-end">View home page</a></div>
    ${Object.entries(SLOTS).map(([g, d]) => `<section class="sec asec"><div class="sechead"><div><h2 class="h2" style="font-size:22px">${d.title}</h2><p class="sub" style="font-size:13.5px;margin:4px 0 0">${d.sub} ${d.kind === 'video' ? 'MP4 video or JPG/PNG image.' : 'JPG, PNG or WebP image, or a frame from a video.'}</p></div><span class="mono acount">${d.labels.filter((_, i) => slots()[g + '.' + i]).length} of ${d.labels.length} custom</span></div>
      <div class="agrid g-${g}">${d.labels.map((l, i) => { const k = g + '.' + i, cur = slots()[k], n = cur || defaults[k]; return `<div class="panel aslot"><div class="aprev" style="aspect-ratio:${d.ratio}" data-hov="${g === 'car' && !isImgU(n) ? n : ''}">${thumb(n)}<span class="abadge ${cur ? 'on' : ''}">${cur ? 'Custom' : 'Default'}</span></div>
        <div class="ainfo"><b>${esc(l)}</b><div class="row abtn"><button class="btn sm pri" data-rep="${k}">Replace</button>${cur ? `<button class="btn sm gho" data-rst="${k}">Reset</button>` : ''}</div></div></div>`; }).join('')}</div></section>`).join('')}
    <section class="sec asec"><div class="sechead"><div><h2 class="h2" style="font-size:22px">Your uploads</h2><p class="sub" style="font-size:13.5px;margin:4px 0 0">Stored on the server. Deleting one puts its spots back to the default.</p></div><span class="mono acount">${lib.uploads.length} files</span></div>
      ${lib.uploads.length ? `<div class="agrid g-lib">${lib.uploads.map((u) => { const n = (u.kind === 'video' ? 'up:' : 'upi:') + u.id; return `<div class="panel aslot"><div class="aprev" style="aspect-ratio:1/1" data-hov="${u.kind === 'video' ? n : ''}">${thumb(n)}<span class="abadge">${u.kind === 'video' ? 'Video' : 'Image'}</span></div><div class="ainfo"><b title="${esc(u.name)}">${esc(u.name || u.id)}</b><div class="row abtn"><span class="sub" style="font-size:12px">${u.bytes < 1e6 ? Math.max(1, Math.round(u.bytes / 1e3)) + ' KB' : (u.bytes / 1e6).toFixed(1) + ' MB'}</span><button class="btn sm gho" style="margin-left:auto" data-del="${u.id}">Delete</button></div></div></div>`; }).join('')}</div>` : '<div class="panel empty" style="padding:36px">No uploads yet. Use Replace on any spot above.</div>'}</section></div>${footer()}`;
    hoverPlay($('#view'));
    $$('[data-rep]').forEach((b) => b.onclick = () => pick(b.dataset.rep));
    $$('[data-rst]').forEach((b) => b.onclick = () => save(b.dataset.rst, null, 'Back to the default'));
    $$('[data-del]').forEach((b) => b.onclick = async () => { if (!confirm('Delete this file? Spots using it go back to the default.')) return; try { S.cat.slots = (await api('POST', `/api/admin/uploads/${b.dataset.del}/delete`, {})).slots; lib = await api('GET', '/api/admin/media'); draw(); toast('Deleted'); } catch (e) { toast(e.message, 'bad'); } });
  };
  const save = async (k, val, msg) => { try { S.cat.slots = (await api('POST', '/api/admin/slots', { key: k, val })).slots; $('#layer').innerHTML = ''; draw(); toast(msg || 'Saved. Live on the home page.'); } catch (e) { toast(e.message, 'bad'); } };
  const pick = (k) => {
    const [g, i] = k.split('.'); const d = SLOTS[g];
    const items = [...lib.uploads.map((u) => (u.kind === 'video' ? 'up:' : 'upi:') + u.id), ...lib.builtin].filter((n) => d.kind === 'video' || true);
    $('#layer').innerHTML = `<div class="amodal" id="am"><div class="panel abox"><div class="ahead"><div><div class="eyebrow">${esc(d.title)}</div><b style="font-size:18px">Replace: ${esc(d.labels[+i])}</b></div><button class="btn sm gho" id="ax" style="margin-left:auto">Close</button></div>
      <label class="adrop" id="adrop"><input type="file" id="af" accept="${d.kind === 'video' ? 'video/mp4,image/jpeg,image/png,image/webp' : 'image/jpeg,image/png,image/webp,video/mp4'}" hidden>${svg('up', 22)}<b>Upload a file</b><span>${d.kind === 'video' ? 'MP4 up to 80 MB, or an image up to 8 MB' : 'Image up to 8 MB. A video gives its first frame.'}</span></label>
      <div class="sub" style="font-size:13px;margin:18px 0 10px">Or pick from the library</div>
      <div class="apick">${items.map((n) => `<button class="apk" data-n="${n}" style="aspect-ratio:${d.ratio}">${thumb(n)}</button>`).join('')}</div></div></div>`;
    $('#ax').onclick = () => { $('#layer').innerHTML = ''; };
    $('#am').onclick = (e) => { if (e.target.id === 'am') $('#layer').innerHTML = ''; };
    $$('.apk').forEach((b) => b.onclick = () => save(k, b.dataset.n));
    $('#af').onchange = async (e) => {
      const f = e.target.files[0]; if (!f) return;
      const box = $('#adrop'); box.classList.add('busy'); box.querySelector('b').textContent = 'Uploading…';
      try {
        const nm = '&name=' + encodeURIComponent(f.name);
        let media;
        if (f.type === 'video/mp4' && d.kind === 'video') {
          if (f.size > 80e6) throw new Error('Videos can be up to 80 MB.');
          const poster = await toJpeg(f);
          const v = await upload(f, 'mp4', nm); await upload(poster, 'jpg', '&id=' + v.id); media = v.media;
        } else {
          if (!f.type.startsWith('video/') && f.size > 8e6) throw new Error('Images can be up to 8 MB.');
          media = (await upload(await toJpeg(f), 'jpg', nm)).media;
        }
        lib = await api('GET', '/api/admin/media');
        await save(k, media, 'Uploaded. Live on the home page.');
      } catch (er) { toast(er.message, 'bad'); box.classList.remove('busy'); box.querySelector('b').textContent = 'Upload a file'; }
    };
  };
  draw();
};

PAGES.notfound = async () => { $('#view').innerHTML = `<div class="empty" style="padding:140px 20px"><b style="font-size:28px">This page does not exist</b><p>It may have moved.</p><a class="btn pri" href="#/">Go home</a></div>`; };

/* ---------- router ---------- */
async function route() {
  clearTimeout(S.poll); $('#layer').innerHTML = '';
  const [p, qs] = (location.hash.slice(1) || '/').split('?');
  const q = new URLSearchParams(qs || '');
  const parts = p.split('/').filter(Boolean);
  renderNav(); window.scrollTo(0, 0);
  const page = parts[0] || 'home';
  const fn = PAGES[page] || PAGES.notfound;
  try { await fn(parts[1], q); } catch (e) { console.error(e); if (e.status === 401) { S.me = null; renderNav(); go('#/login'); } else toast(e.message, 'bad'); }
}
window.addEventListener('hashchange', route);
// The nav shrinks to a small pill once you scroll (and always on phones).
function compactNav() {
  const app = document.body.classList.contains('appmode');
  const c = innerWidth <= 900 || (!app && scrollY > 140);
  if (document.body.classList.contains('compact') !== c) { document.body.classList.toggle('compact', c); if (!c) { const m = $('#mmenu'); if (m) m.classList.remove('open'); } }
  $('#nav').classList.toggle('scr', scrollY > 4);
}
window.addEventListener('scroll', compactNav, { passive: true });
window.addEventListener('resize', compactNav);
(async () => { S.cat = await api('GET', '/api/catalog'); await refreshMe(); route(); })();

// Tie each form label to the control right after it, so screen readers announce the field name.
new MutationObserver(() => $$('label.lb').forEach((l, i) => { const n = l.nextElementSibling; if (l.htmlFor || !n || !/^(INPUT|SELECT|TEXTAREA)$/.test(n.tagName)) return; if (!n.id) n.id = 'fld-' + i; l.htmlFor = n.id; }))
  .observe(document.getElementById('view'), { childList: true, subtree: true });
// App pages (sidebar layout) are full width, so the nav matches their edges.
new MutationObserver(() => document.body.classList.toggle('appmode', !!document.querySelector('#view > .app')))
  .observe(document.getElementById('view'), { childList: true });
