Makes scene.bin from scene.glb. Only needed when the model changes. The shapes are not changed, only thinned where no eye can see it.

    npm i @gltf-transform/core @gltf-transform/extensions meshoptimizer three@0.172.0 three-mesh-bvh@0.9.0
    node prep.mjs ../scene.glb && node ao.mjs && node pack.mjs && cp scene.bin ../scene.bin

Then raise ?v= on scene.bin and hero3d.js in index.html, and remake still-wide.webp and still-tall.webp:
startHero(box, {view: {h: 3.6}}) in a 1860x1080 box, and {h: 5.504} in a 1100x1760 box.
