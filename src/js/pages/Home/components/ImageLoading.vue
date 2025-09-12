<script lang="ts" setup>
import Loading from '@/assets/loading.mp4';
</script>

<template>
  <!-- <div class="loader"></div> -->
  <video loop autoplay muted class="video object-cover">
    <source :src="Loading" type="video/mp4" />
  </video>
</template>

<style lang="scss" scoped>
.video {
  width: 112px;
  height: 64px;
  border-radius: 4px;
}
.loader {
  width: 112px;
  height: 64px;
  position: relative;
  background: #fff;
  border-radius: 4px;
  overflow: hidden;
}

.loader:before {
  content: '';
  position: absolute;
  left: 20;
  bottom: 0;
  width: 70px;
  height: 42px;
  transform: rotate(45deg) translate(30%, 40%);
  background: #ff9371;
  box-shadow: 32px -34px 0 5px #ff3d00;
  animation: slide 2s infinite ease-in-out alternate;
}

.loader:after {
  content: '';
  position: absolute;
  left: 35px;
  top: 10px;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: #ff3d00;
  transform: rotate(0deg);
  transform-origin: 35px 265px;
  animation: rotate 2s infinite ease-in-out;
}

@keyframes slide {
  0%,
  100% {
    bottom: -35px;
  }

  25%,
  75% {
    bottom: -2px;
  }

  20%,
  80% {
    bottom: 2px;
  }
}

@keyframes rotate {
  0% {
    transform: rotate(-15deg);
  }

  25%,
  75% {
    transform: rotate(0deg);
  }

  100% {
    transform: rotate(25deg);
  }
}
</style>
