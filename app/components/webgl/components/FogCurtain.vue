<script setup>
import { shallowRef, watch, onMounted, onUnmounted } from "vue";
import { useTres } from "@tresjs/core";
import { Color, Mesh, PlaneGeometry } from "three";
import { MeshBasicNodeMaterial } from "three/webgpu";
import {
  Fn, uniform, uv, time, vec2, vec3, vec4, color, positionGeometry, screenSize, smoothstep,
  mix, mx_fractal_noise_float,
} from "three/tsl";
import { useMainStore } from "@/stores";

// The home ↔ Garden transition (utils/homeGardenTransition.js): a fog billboard locked in
// front of the camera, drawn over everything, so the fog hides the whole view. As fogCover
// rises, fog billows in from the first frame, thickest patches first, until the view is
// solid fog; fogDarkening then turns it to #111. Hidden (and not drawn at all) while both
// are 0, so an ordinary visit never pays for it.
const mainStore = useMainStore();

// The fog's colour between billows and on their crests; the crest matches the tint of the
// scene's smoke (Smoke.vue).
const FOG_COLOUR_DEEP = new Color("#2c323b");
const FOG_COLOUR_LIT = new Color("#5a6370");
const GARDEN_BACKGROUND = new Color("#111111");
// Billow size on screen (higher = smaller), how fast they drift, and how soft their edges.
const BILLOW_SCALE = 1.6;
const BILLOW_DRIFT = 0.08;
const BILLOW_EDGE = 0.35;
// Where the cover edge starts: just under the thickest billows, so the first ones show as
// soon as fogCover leaves 0.
const FIRST_BILLOW = 0.8;

const uCover = uniform(mainStore.fogCover);
const uDarkening = uniform(mainStore.fogDarkening);

// 0..1 billow pattern in screen space, drifting sideways and slowly changing shape.
const fogBillows = () => {
  const aspect = screenSize.x.div(screenSize.y);
  const billowUv = uv().mul(vec2(aspect, 1)).mul(BILLOW_SCALE);
  const drift = time.mul(BILLOW_DRIFT);
  return mx_fractal_noise_float(vec3(billowUv.x.add(drift), billowUv.y, drift.mul(0.6)), 4)
    .mul(0.5)
    .add(0.5)
    .clamp();
};

const material = new MeshBasicNodeMaterial();
material.transparent = true;
material.depthTest = false;
material.depthWrite = false;
material.fog = false;
// The plane's corners are already in clip space (-1..1), so it fills the screen whatever
// the camera does.
material.vertexNode = vec4(positionGeometry.xy, 0, 1);
material.colorNode = Fn(() => {
  const billows = fogBillows();
  // Just above 0 the thickest billows show; at 1 the edge is below the thinnest (all fog).
  const edge = uCover.mul(-(FIRST_BILLOW + BILLOW_EDGE)).add(FIRST_BILLOW);
  const cover = smoothstep(edge, edge.add(BILLOW_EDGE), billows);
  const fogColour = mix(color(FOG_COLOUR_DEEP), color(FOG_COLOUR_LIT), billows);
  return vec4(mix(fogColour, color(GARDEN_BACKGROUND), uDarkening), cover);
})();

const curtain = new Mesh(new PlaneGeometry(2, 2), material);
curtain.frustumCulled = false;
// Drawn after everything else, the smoke (renderOrder 1) included.
curtain.renderOrder = 1000;
curtain.visible = false;

// A static scene (reduced motion, tier 0) only renders when invalidated.
const { invalidate } = useTres();
watch(
  () => [mainStore.fogCover, mainStore.fogDarkening],
  ([fogCover, fogDarkening]) => {
    uCover.value = fogCover;
    uDarkening.value = fogDarkening;
    curtain.visible = fogCover > 0 || fogDarkening > 0;
    invalidate();
  },
  { immediate: true }
);

const groupRef = shallowRef();
onMounted(() => groupRef.value.add(curtain));
onUnmounted(() => {
  curtain.geometry.dispose();
  material.dispose();
});
</script>

<template>
  <TresGroup ref="groupRef" />
</template>
