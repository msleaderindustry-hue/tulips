    (function () {
      'use strict';

      function mulberry32(seed) {
        let a = seed >>> 0;
        return function () {
          a |= 0;
          a = (a + 0x6d2b79f5) | 0;
          let t = Math.imul(a ^ (a >>> 15), 1 | a);
          t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
          return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
      }

      const rand = mulberry32(202699);
      function randRange(min, max) {
        return min + rand() * (max - min);
      }

      function smoothstep(edge0, edge1, x) {
        const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
        return t * t * (3 - 2 * t);
      }

      // ============================================================
      // Photorealistic Florist Palettes & Lighting Moods
      // ============================================================
      const PALETTES = {
        blush: {
          bgCenter: new THREE.Color(0x281b22),
          bgEdge: new THREE.Color(0x09070a),
          variants: [
            { base: '#d4dec0', low: '#bc456e', mid: '#dc7499', tip: '#f5bcd0', vein: '#94284e', sss: '#ff8ab4' },
            { base: '#dce3c7', low: '#ca567e', mid: '#e887a8', tip: '#fad2e0', vein: '#a3335a', sss: '#ffa3c4' },
            { base: '#ced8b8', low: '#a8365e', mid: '#cc5e84', tip: '#efa2bd', vein: '#801c40', sss: '#f576a3' },
            { base: '#d5dec0', low: '#e8e4d4', mid: '#f6f3ea', tip: '#fffefb', vein: '#cfc9b6', sss: '#fff6d6' }
          ],
          ribbon: '#e39eb9',
          wrapColor: '#dedbd8',
          petalParticle: 0xf09bb8
        },
        sunset: {
          bgCenter: new THREE.Color(0x281a15),
          bgEdge: new THREE.Color(0x090605),
          variants: [
            { base: '#e0deb0', low: '#c74536', mid: '#e67258', tip: '#ffc4a3', vein: '#99271b', sss: '#ff8e69' },
            { base: '#e6e3b8', low: '#db6246', mid: '#f2926f', tip: '#ffdbc2', vein: '#b03f27', sss: '#ffa880' },
            { base: '#d9d6a6', low: '#b53438', mid: '#d65658', tip: '#ffad9e', vein: '#871b21', sss: '#f5716e' },
            { base: '#dce0be', low: '#f0e9d5', mid: '#faf4e6', tip: '#fffdf7', vein: '#d6cdb6', sss: '#fff3cf' }
          ],
          ribbon: '#e69d88',
          wrapColor: '#e0dcd6',
          petalParticle: 0xf7a88e
        },
        velvet: {
          bgCenter: new THREE.Color(0x22121b),
          bgEdge: new THREE.Color(0x070407),
          variants: [
            { base: '#c7ccb3', low: '#660927', mid: '#941a43', tip: '#d46187', vein: '#450318', sss: '#d93468' },
            { base: '#cfd4bc', low: '#7d1236', mid: '#ab2955', tip: '#e381a1', vein: '#590823', sss: '#eb4a7d' },
            { base: '#bfc4ab', low: '#4f041d', mid: '#781032', tip: '#bd476e', vein: '#330111', sss: '#bd2254' },
            { base: '#d5dec0', low: '#e8e2d4', mid: '#f6f1e6', tip: '#fffdf7', vein: '#cfc7b2', sss: '#fff4d6' }
          ],
          ribbon: '#b54e72',
          wrapColor: '#ded9dc',
          petalParticle: 0xd45b84
        },
        ivory: {
          bgCenter: new THREE.Color(0x1f2128),
          bgEdge: new THREE.Color(0x07080b),
          variants: [
            { base: '#d2dbb8', low: '#e6e2d2', mid: '#f5f2e8', tip: '#ffffff', vein: '#c9c3af', sss: '#fff8db' },
            { base: '#d7e0be', low: '#ebe6da', mid: '#faf7ef', tip: '#ffffff', vein: '#d1cbb9', sss: '#fff9e0' },
            { base: '#cdd6b2', low: '#e0dccd', mid: '#f0ece2', tip: '#fffefb', vein: '#c2bca8', sss: '#fff5d1' },
            { base: '#d7e0be', low: '#ece8de', mid: '#fbf8f0', tip: '#ffffff', vein: '#d1ccc0', sss: '#fff9e3' }
          ],
          ribbon: '#ded0c0',
          wrapColor: '#e0e0e0',
          petalParticle: 0xfaf5eb
        }
      };

      const LIGHT_MODES = [
        {
          label: 'Сказочный',
          hemiSky: 0xffeef8,
          hemiGround: 0x241628,
          hemiInt: 0.54,
          keyColor: 0xfff2e2,
          keyInt: 1.18,
          fillColor: 0xcabef8,
          fillInt: 0.45,
          rimColor: 0xff94c8,
          rimInt: 0.95,
          bloomStrength: 0.26,
          exposure: 1.08
        },
        {
          label: 'Дневной',
          hemiSky: 0xfffbf8,
          hemiGround: 0x262a22,
          hemiInt: 0.74,
          keyColor: 0xfffaf0,
          keyInt: 1.75,
          fillColor: 0xdce8ff,
          fillInt: 0.45,
          rimColor: 0xffd6e8,
          rimInt: 0.9,
          bloomStrength: 0.14,
          exposure: 1.05
        },
        {
          label: 'Золотой час',
          hemiSky: 0xffe4be,
          hemiGround: 0x2b1d15,
          hemiInt: 0.62,
          keyColor: 0xffc478,
          keyInt: 1.82,
          fillColor: 0xffa488,
          fillInt: 0.50,
          rimColor: 0xffd47a,
          rimInt: 1.65,
          bloomStrength: 0.24,
          exposure: 1.09
        },
        {
          label: 'Лунная ночь',
          hemiSky: 0xc2d8ff,
          hemiGround: 0x121526,
          hemiInt: 0.54,
          keyColor: 0xdbe8ff,
          keyInt: 1.42,
          fillColor: 0xb09ef5,
          fillInt: 0.62,
          rimColor: 0xffa3d8,
          rimInt: 1.58,
          bloomStrength: 0.24,
          exposure: 1.04
        }
      ];

      // ============================================================
      // Scene, High-DPI Renderer & Studio Softbox IBL
      // ============================================================
      const container = document.getElementById('canvas-container');
      const scene = new THREE.Scene();

      const camera = new THREE.PerspectiveCamera(
        34,
        window.innerWidth / window.innerHeight,
        0.1,
        100
      );

      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance'
      });
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      renderer.setPixelRatio(dpr);
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.outputEncoding = THREE.sRGBEncoding;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      container.appendChild(renderer.domElement);

      const maxAniso = renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 8;

      function configureTexture(canvas, isSRGB, repeat) {
        const tex = new THREE.CanvasTexture(canvas);
        if (isSRGB) tex.encoding = THREE.sRGBEncoding;
        tex.anisotropy = maxAniso;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.generateMipmaps = true;
        if (repeat) {
          tex.wrapS = THREE.RepeatWrapping;
          tex.wrapT = THREE.RepeatWrapping;
        }
        tex.needsUpdate = true;
        return tex;
      }

      // Convert a grayscale height canvas into a crisp tangent-space RGB Normal Map (Sobel filter)
      function heightCanvasToNormalTexture(heightCanvas, strength, repeat) {
        const w = heightCanvas.width;
        const h = heightCanvas.height;
        const src = heightCanvas.getContext('2d').getImageData(0, 0, w, h).data;
        const outCanvas = document.createElement('canvas');
        outCanvas.width = w;
        outCanvas.height = h;
        const outCtx = outCanvas.getContext('2d');
        const outImg = outCtx.createImageData(w, h);
        const dst = outImg.data;

        function sample(x, y) {
          const cx = (x + w) % w;
          const cy = (y + h) % h;
          return src[(cy * w + cx) * 4] / 255.0;
        }

        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const tl = sample(x - 1, y - 1);
            const t  = sample(x,     y - 1);
            const tr = sample(x + 1, y - 1);
            const l  = sample(x - 1, y);
            const r  = sample(x + 1, y);
            const bl = sample(x - 1, y + 1);
            const b  = sample(x,     y + 1);
            const br = sample(x + 1, y + 1);

            const dx = (tr + 2.0 * r + br) - (tl + 2.0 * l + bl);
            const dy = (bl + 2.0 * b + br) - (tl + 2.0 * t + tr);

            let nx = -dx * strength;
            let ny = -dy * strength;
            let nz = 1.0;
            const invLen = 1.0 / Math.sqrt(nx * nx + ny * ny + nz * nz);
            nx *= invLen;
            ny *= invLen;
            nz *= invLen;

            const idx = (y * w + x) * 4;
            dst[idx]     = Math.round((nx * 0.5 + 0.5) * 255);
            dst[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
            dst[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
            dst[idx + 3] = 255;
          }
        }
        outCtx.putImageData(outImg, 0, 0);
        return configureTexture(outCanvas, false, repeat);
      }

      // Studio radial backdrop sphere so post-processing bloom blends seamlessly with background
      const bgUniforms = {
        uCenter: { value: new THREE.Color(0x2e151d) },
        uEdge: { value: new THREE.Color(0x090407) }
      };
      const bgMesh = new THREE.Mesh(
        new THREE.SphereGeometry(36, 32, 24),
        new THREE.ShaderMaterial({
          side: THREE.BackSide,
          depthWrite: false,
          uniforms: bgUniforms,
          vertexShader: `
            varying vec3 vWorldPos;
            void main() {
              vec4 wp = modelMatrix * vec4(position, 1.0);
              vWorldPos = wp.xyz;
              gl_Position = projectionMatrix * viewMatrix * wp;
            }
          `,
          fragmentShader: `
            uniform vec3 uCenter;
            uniform vec3 uEdge;
            varying vec3 vWorldPos;
            void main() {
              vec3 d = normalize(vWorldPos);
              float h = clamp(1.0 - abs(d.y + 0.08) * 1.15, 0.0, 1.0);
              float rad = pow(h, 1.8);
              vec3 col = mix(uEdge, uCenter, rad);
              float n1 = sin(d.x * 7.0 + sin(d.y * 5.0)) * sin(d.y * 9.0 + d.z * 6.0);
              float n2 = sin(d.z * 11.0 + d.x * 4.0) * sin(d.y * 13.0 - d.x * 8.0);
              col += vec3(0.075, 0.055, 0.04) * smoothstep(0.25, 0.95, n1) * h;
              col += vec3(0.02, 0.04, 0.025) * smoothstep(0.2, 0.9, n2) * h;
              gl_FragColor = vec4(col, 1.0);
            }
          `
        })
      );
      scene.add(bgMesh);

      // Studio softbox IBL reflection environment
      function createFlowerShopEnvironment() {
        const pmrem = new THREE.PMREMGenerator(renderer);
        pmrem.compileEquirectangularShader();
        const envScene = new THREE.Scene();
        envScene.background = new THREE.Color(0x1f1b1e);
        const panelGeo = new THREE.PlaneGeometry(1, 1);

        function addSoftbox(x, y, z, w, h, color, intensity) {
          const m = new THREE.Mesh(
            panelGeo,
            new THREE.MeshBasicMaterial({
              color: new THREE.Color(color).multiplyScalar(intensity),
              side: THREE.DoubleSide
            })
          );
          m.position.set(x, y, z);
          m.scale.set(w, h, 1);
          m.lookAt(0, 0, 0);
          envScene.add(m);
        }

        addSoftbox(-7, 7, 7, 10, 10, 0xfffdf8, 2.0);
        addSoftbox(1, 10, 2, 11, 11, 0xfffaf2, 1.5);
        addSoftbox(8, 3, 4, 8, 8, 0xe8f0ff, 1.2);
        addSoftbox(0, 5, -9, 10, 5, 0xffe6f0, 1.8);
        addSoftbox(-6, -2, -5, 6, 5, 0xffd8e4, 0.9);

        const envRT = pmrem.fromScene(envScene, 0.045);
        pmrem.dispose();
        return envRT.texture;
      }
      scene.environment = createFlowerShopEnvironment();

      // ============================================================
      // Custom Multi-Pass Cinema Post-Processing (HDR Bloom + Filmic Lens)
      // ============================================================
      const postState = {
        enabled: true,
        bloomStrength: 0.26
      };

      const rtParams = {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat
      };

      let sceneRT = new THREE.WebGLRenderTarget(
        Math.floor(window.innerWidth * dpr),
        Math.floor(window.innerHeight * dpr),
        rtParams
      );
      let bloomRT1 = new THREE.WebGLRenderTarget(
        Math.max(256, Math.floor(window.innerWidth * 0.4)),
        Math.max(256, Math.floor(window.innerHeight * 0.4)),
        rtParams
      );
      let bloomRT2 = new THREE.WebGLRenderTarget(
        Math.max(256, Math.floor(window.innerWidth * 0.4)),
        Math.max(256, Math.floor(window.innerHeight * 0.4)),
        rtParams
      );

      const postScene = new THREE.Scene();
      const postCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      const quadGeo = new THREE.PlaneGeometry(2, 2);

      const brightPassMat = new THREE.ShaderMaterial({
        uniforms: {
          tDiffuse: { value: null },
          uThreshold: { value: 0.89 }
        },
        vertexShader: `
          varying vec2 vUv;
          void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
        `,
        fragmentShader: `
          uniform sampler2D tDiffuse;
          uniform float uThreshold;
          varying vec2 vUv;
          void main() {
            vec3 c = texture2D(tDiffuse, vUv).rgb;
            float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
            float soft = smoothstep(uThreshold - 0.12, uThreshold + 0.22, luma);
            gl_FragColor = vec4(c * soft, 1.0);
          }
        `
      });

      const blurPassMat = new THREE.ShaderMaterial({
        uniforms: {
          tDiffuse: { value: null },
          uDirection: { value: new THREE.Vector2(1.0 / 512.0, 0.0) }
        },
        vertexShader: `
          varying vec2 vUv;
          void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
        `,
        fragmentShader: `
          uniform sampler2D tDiffuse;
          uniform vec2 uDirection;
          varying vec2 vUv;
          void main() {
            vec3 sum = texture2D(tDiffuse, vUv).rgb * 0.227027;
            sum += texture2D(tDiffuse, vUv + uDirection * 1.384615).rgb * 0.316216;
            sum += texture2D(tDiffuse, vUv - uDirection * 1.384615).rgb * 0.316216;
            sum += texture2D(tDiffuse, vUv + uDirection * 3.230769).rgb * 0.070270;
            sum += texture2D(tDiffuse, vUv - uDirection * 3.230769).rgb * 0.070270;
            gl_FragColor = vec4(sum, 1.0);
          }
        `
      });

      const compositeMat = new THREE.ShaderMaterial({
        uniforms: {
          tScene: { value: null },
          tBloom: { value: null },
          uBloomStrength: { value: 0.26 },
          uTime: { value: 0.0 }
        },
        vertexShader: `
          varying vec2 vUv;
          void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
        `,
        fragmentShader: `
          uniform sampler2D tScene;
          uniform sampler2D tBloom;
          uniform float uBloomStrength;
          uniform float uTime;
          varying vec2 vUv;

          float hash(vec2 p) {
            return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
          }

          void main() {
            // Ultra-subtle photographic lens chromatic dispersion near outer corners
            vec2 fromCenter = vUv - 0.5;
            float distSq = dot(fromCenter, fromCenter);
            vec2 caOffset = fromCenter * distSq * 0.0012;

            float r = texture2D(tScene, vUv + caOffset).r;
            float g = texture2D(tScene, vUv).g;
            float b = texture2D(tScene, vUv - caOffset).b;
            vec3 base = vec3(r, g, b);

            vec3 bloom = texture2D(tBloom, vUv).rgb;
            vec3 col = base + bloom * uBloomStrength;

            // Gentle filmic S-curve contrast & saturation polish
            col = mix(col, col * col * (3.0 - 2.0 * col), 0.14);

            // Soft optical lens vignette
            float vig = 1.0 - smoothstep(0.24, 0.92, distSq * 1.45);
            col *= mix(0.66, 1.0, vig);

            // Whisper-subtle organic 35mm sensor micro-grain (breaks up flat gradients)
            float grain = (hash(vUv * 1200.0 + fract(uTime * 0.1)) - 0.5) * 0.014;
            col += grain;

            gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
          }
        `
      });

      const postQuad = new THREE.Mesh(quadGeo, brightPassMat);
      postScene.add(postQuad);

      function renderWithPost(time) {
        if (!postState.enabled) {
          renderer.setRenderTarget(null);
          renderer.render(scene, camera);
          return;
        }

        // 1. Render full-res scene to offscreen target
        renderer.setRenderTarget(sceneRT);
        renderer.render(scene, camera);

        // 2. Extract bright highlights for soft photographic bloom
        postQuad.material = brightPassMat;
        brightPassMat.uniforms.tDiffuse.value = sceneRT.texture;
        renderer.setRenderTarget(bloomRT1);
        renderer.render(postScene, postCamera);

        // 3. Two-pass separable Gaussian blur (2 iterations for creamy optical halation)
        postQuad.material = blurPassMat;
        for (let iter = 0; iter < 2; iter++) {
          const spread = iter === 0 ? 1.5 : 3.0;
          blurPassMat.uniforms.tDiffuse.value = bloomRT1.texture;
          blurPassMat.uniforms.uDirection.value.set(spread / bloomRT1.width, 0.0);
          renderer.setRenderTarget(bloomRT2);
          renderer.render(postScene, postCamera);

          blurPassMat.uniforms.tDiffuse.value = bloomRT2.texture;
          blurPassMat.uniforms.uDirection.value.set(0.0, spread / bloomRT2.height);
          renderer.setRenderTarget(bloomRT1);
          renderer.render(postScene, postCamera);
        }

        // 4. Final photographic composite to screen
        postQuad.material = compositeMat;
        compositeMat.uniforms.tScene.value = sceneRT.texture;
        compositeMat.uniforms.tBloom.value = bloomRT1.texture;
        compositeMat.uniforms.uBloomStrength.value = postState.bloomStrength;
        compositeMat.uniforms.uTime.value = time;
        renderer.setRenderTarget(null);
        renderer.render(postScene, postCamera);
      }

      // ============================================================
      // Macro Botanical Textures + True Tangent-Space Normal Maps
      // ============================================================
      function createTulipPetalTexture(variant, seedOffset) {
        const size = 1024;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const tRand = mulberry32(4109 + seedOffset * 131);

        const grad = ctx.createLinearGradient(0, size, 0, 0);
        grad.addColorStop(0.0, variant.base);
        grad.addColorStop(0.09, variant.low);
        grad.addColorStop(0.46, variant.mid);
        grad.addColorStop(0.85, variant.tip);
        grad.addColorStop(1.0, variant.tip);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, size, size);

        // Rich velvety dorsal flush
        const spineGrad = ctx.createRadialGradient(size * 0.5, size * 0.58, 16, size * 0.5, size * 0.55, size * 0.42);
        spineGrad.addColorStop(0, variant.low);
        spineGrad.addColorStop(0.65, 'rgba(0,0,0,0)');
        ctx.globalAlpha = 0.28;
        ctx.fillStyle = spineGrad;
        ctx.fillRect(0, 0, size, size);
        ctx.globalAlpha = 1.0;

        // Dense macro-scale parallel tulip capillaries
        ctx.save();
        for (let i = -84; i <= 84; i++) {
          const norm = i / 84;
          const x0 = size * 0.5 + norm * size * 0.08;
          const cpX = size * 0.5 + norm * size * 0.46;
          const x1 = size * 0.5 + norm * size * 0.32;
          ctx.beginPath();
          ctx.moveTo(x0, size);
          ctx.bezierCurveTo(cpX, size * 0.66, cpX * 0.92 + x1 * 0.08, size * 0.30, x1, 0);
          const isLight = i % 3 === 0;
          ctx.strokeStyle = isLight ? 'rgba(255, 250, 252, 0.32)' : variant.vein;
          ctx.globalAlpha = isLight ? 0.15 : (i % 2 === 0 ? 0.15 : 0.07);
          ctx.lineWidth = i === 0 ? 3.2 : (isLight ? 1.1 : 1.4);
          ctx.stroke();
        }
        ctx.restore();

        // Fine organic epidermal pigment variation
        ctx.save();
        for (let i = 0; i < 110; i++) {
          const rx = tRand() * size;
          const ry = tRand() * size;
          const rr = 28 + tRand() * 90;
          const g = ctx.createRadialGradient(rx, ry, 0, rx, ry, rr);
          g.addColorStop(0, tRand() > 0.5 ? 'rgba(255, 245, 248, 0.045)' : 'rgba(65, 18, 32, 0.032)');
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g;
          ctx.fillRect(rx - rr, ry - rr, rr * 2, rr * 2);
        }
        ctx.restore();

        for (let i = 0; i < 150; i++) {
          const fromTip = tRand() < 0.45;
          const x = size * (0.08 + tRand() * 0.84);
          const y0 = fromTip ? 0 : size;
          const len = size * (0.12 + tRand() * 0.5) * (fromTip ? 1 : -1);
          ctx.beginPath();
          ctx.moveTo(x - 3 - tRand() * 9, y0);
          ctx.quadraticCurveTo(x + (tRand() - 0.5) * 70, y0 + len * 0.6, x + (tRand() - 0.5) * 50, y0 + len);
          ctx.quadraticCurveTo(x + 8, y0 + len * 0.5, x + 3 + tRand() * 9, y0);
          ctx.fillStyle = fromTip ? variant.mid : (tRand() < 0.5 ? variant.low : variant.tip);
          ctx.globalAlpha = 0.07 + tRand() * 0.13;
          ctx.fill();
        }
        for (let i = 0; i < 2600; i++) {
          ctx.fillStyle = tRand() < 0.5 ? variant.vein : '#ffffff';
          ctx.globalAlpha = 0.04 + tRand() * 0.12;
          ctx.fillRect(tRand() * size, tRand() * size, 1 + tRand() * 2, 2 + tRand() * 5);
        }
        ctx.globalAlpha = 1;

        // Pale translucent waxy edge
        const edgeGrad = ctx.createLinearGradient(0, 0, size, 0);
        edgeGrad.addColorStop(0.0, 'rgba(255, 252, 253, 0.28)');
        edgeGrad.addColorStop(0.10, 'rgba(255, 252, 253, 0)');
        edgeGrad.addColorStop(0.90, 'rgba(255, 252, 253, 0)');
        edgeGrad.addColorStop(1.0, 'rgba(255, 252, 253, 0.28)');
        ctx.fillStyle = edgeGrad;
        ctx.fillRect(0, 0, size, size);

        return configureTexture(canvas, true, false);
      }

      function createPetalNormalMap() {
        const size = 512;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#808080';
        ctx.fillRect(0, 0, size, size);

        // Longitudinal botanical ridges + micro-cellular shimmer
        for (let i = -56; i <= 56; i++) {
          const norm = i / 56;
          const x0 = size * 0.5 + norm * size * 0.08;
          const cpX = size * 0.5 + norm * size * 0.46;
          const x1 = size * 0.5 + norm * size * 0.32;
          ctx.beginPath();
          ctx.moveTo(x0, size);
          ctx.bezierCurveTo(cpX, size * 0.66, cpX * 0.92 + x1 * 0.08, size * 0.30, x1, 0);
          ctx.strokeStyle = i % 2 === 0 ? '#a8a8a8' : '#5e5e5e';
          ctx.globalAlpha = 0.65;
          ctx.lineWidth = i === 0 ? 3.5 : 1.8;
          ctx.stroke();
        }

        // Subtle velvety cellular micro-grain
        const nRand = mulberry32(9911);
        ctx.globalAlpha = 0.14;
        for (let i = 0; i < 6000; i++) {
          const x = nRand() * size;
          const y = nRand() * size;
          ctx.fillStyle = nRand() > 0.5 ? '#b8b8b8' : '#4a4a4a';
          ctx.fillRect(x, y, 1.5, 1.5);
        }

        return heightCanvasToNormalTexture(canvas, 1.65, false);
      }

      function createLeafMaps() {
        const w = 512;
        const h = 1024;
        const cCol = document.createElement('canvas');
        cCol.width = w;
        cCol.height = h;
        const ctx = cCol.getContext('2d');

        const cH = document.createElement('canvas');
        cH.width = 256;
        cH.height = 512;
        const ctxH = cH.getContext('2d');
        ctxH.fillStyle = '#808080';
        ctxH.fillRect(0, 0, 256, 512);

        const grad = ctx.createLinearGradient(0, h, 0, 0);
        grad.addColorStop(0.0, '#1c381b');
        grad.addColorStop(0.32, '#2d572a');
        grad.addColorStop(0.75, '#44783e');
        grad.addColorStop(1.0, '#629954');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        const sideG = ctx.createLinearGradient(0, 0, w, 0);
        sideG.addColorStop(0, 'rgba(148, 188, 152, 0.25)');
        sideG.addColorStop(0.25, 'rgba(148, 188, 152, 0)');
        sideG.addColorStop(0.75, 'rgba(148, 188, 152, 0)');
        sideG.addColorStop(1, 'rgba(148, 188, 152, 0.25)');
        ctx.fillStyle = sideG;
        ctx.fillRect(0, 0, w, h);

        for (let x = 5; x < w; x += 5) {
          ctx.beginPath();
          ctx.moveTo(x, h);
          ctx.lineTo(x, 0);
          ctx.strokeStyle = x % 10 === 0 ? 'rgba(215, 242, 204, 0.15)' : 'rgba(14, 34, 13, 0.16)';
          ctx.lineWidth = x % 15 === 0 ? 1.8 : 1.1;
          ctx.stroke();

          if (x % 6 === 0) {
            ctxH.beginPath();
            ctxH.moveTo(x * 0.5, 512);
            ctxH.lineTo(x * 0.5, 0);
            ctxH.strokeStyle = x % 12 === 0 ? '#a4a4a4' : '#5e5e5e';
            ctxH.lineWidth = 1.6;
            ctxH.stroke();
          }
        }

        const midGrad = ctx.createLinearGradient(w * 0.44, 0, w * 0.56, 0);
        midGrad.addColorStop(0, 'rgba(0,0,0,0)');
        midGrad.addColorStop(0.45, 'rgba(14, 34, 13, 0.24)');
        midGrad.addColorStop(0.55, 'rgba(224, 248, 214, 0.24)');
        midGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = midGrad;
        ctx.fillRect(w * 0.44, 0, w * 0.12, h);

        return {
          map: configureTexture(cCol, true, false),
          normalMap: heightCanvasToNormalTexture(cH, 1.5, false)
        };
      }

      function createMatteWrapMaps() {
        const size = 1024;
        const cCol = document.createElement('canvas');
        cCol.width = size;
        cCol.height = size;
        const ctx = cCol.getContext('2d');

        const cH = document.createElement('canvas');
        cH.width = 512;
        cH.height = 512;
        const ctxH = cH.getContext('2d');
        ctxH.fillStyle = '#808080';
        ctxH.fillRect(0, 0, 512, 512);

        const cRough = document.createElement('canvas');
        cRough.width = 512;
        cRough.height = 512;
        const ctxR = cRough.getContext('2d');
        ctxR.fillStyle = '#9c9c9c'; // ~0.61 velvety matte base
        ctxR.fillRect(0, 0, 512, 512);

        // Soft warm-pearl frosted Korean floral film gradient
        const grad = ctx.createLinearGradient(0, size, 0, 0);
        grad.addColorStop(0.0, '#d8d4d1');
        grad.addColorStop(0.32, '#e4e1de');
        grad.addColorStop(0.75, '#f0eeec');
        grad.addColorStop(1.0, '#f7f5f3');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, size, size);

        // Fine frosted vellum cellulose micro-grain
        const pRand = mulberry32(7712);
        for (let i = 0; i < 14000; i++) {
          const x = pRand() * size;
          const y = pRand() * size;
          const len = 2 + pRand() * 7;
          const ang = pRand() * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
          ctx.strokeStyle = pRand() > 0.5 ? 'rgba(255,255,255,0.22)' : 'rgba(155,150,148,0.08)';
          ctx.lineWidth = 0.8 + pRand() * 0.7;
          ctx.stroke();
        }

        // Hand-crumpled facets: irregular soft creases, each with a lit and a shaded side
        for (let i = 0; i < 150; i++) {
          let x = pRand() * 512, y = pRand() * 512, a = pRand() * 6.28;
          const pts = [[x, y]];
          for (let k = 0; k < 4; k++) {
            a += (pRand() - 0.5) * 1.3;
            x += Math.cos(a) * (12 + pRand() * 30);
            y += Math.sin(a) * (12 + pRand() * 30);
            pts.push([x, y]);
          }
          [['#d0d0d0', 'rgba(255,255,255,0.3)', 0], ['#404040', 'rgba(110,100,104,0.13)', 3]].forEach((c) => {
            ctxH.beginPath();
            ctx.beginPath();
            pts.forEach((q, k) => {
              ctxH[k ? 'lineTo' : 'moveTo'](q[0] + c[2], q[1] + c[2]);
              ctx[k ? 'lineTo' : 'moveTo']((q[0] + c[2]) * 2, (q[1] + c[2]) * 2);
            });
            ctxH.globalAlpha = 0.35; ctxH.lineWidth = 3; ctxH.strokeStyle = c[0]; ctxH.stroke();
            ctx.lineWidth = 2.5; ctx.strokeStyle = c[1]; ctx.stroke();
          });
        }
        ctxH.globalAlpha = 1;

        // Crisp radial florist pinch-folds radiating from the cinched waist (v = 0.36 -> y = 512 * 0.64)
        const waistY = 512 * 0.64;
        for (let i = 0; i < 18; i++) {
          const uPos = (i + 0.5) / 18;
          const xTop = uPos * 512 + (pRand() - 0.5) * 26;
          const xWaist = 256 + (uPos - 0.5) * 180;
          const xBot = uPos * 512 + (pRand() - 0.5) * 32;
          const isRidge = i % 2 === 0;

          // Heightfield sharp fold crease
          ctxH.beginPath();
          ctxH.moveTo(xTop, 0);
          ctxH.lineTo(xWaist, waistY);
          ctxH.lineTo(xBot, 512);
          ctxH.strokeStyle = isRidge ? '#c8c8c8' : '#3a3a3a';
          ctxH.globalAlpha = 0.52;
          ctxH.lineWidth = 6 + pRand() * 5;
          ctxH.stroke();

          // Subtle matching crease shading in albedo
          ctx.beginPath();
          ctx.moveTo(xTop * 2, 0);
          ctx.lineTo(xWaist * 2, waistY * 2);
          ctx.lineTo(xBot * 2, size);
          ctx.strokeStyle = isRidge ? 'rgba(255,255,255,0.28)' : 'rgba(128,122,126,0.16)';
          ctx.lineWidth = 10 + pRand() * 8;
          ctx.stroke();

          // Roughness variation: ridges slightly silkier, valleys deeper matte
          ctxR.beginPath();
          ctxR.moveTo(xTop, 0);
          ctxR.lineTo(xWaist, waistY);
          ctxR.lineTo(xBot, 512);
          ctxR.strokeStyle = isRidge ? '#787878' : '#bababa';
          ctxR.globalAlpha = 0.45;
          ctxR.lineWidth = 8;
          ctxR.stroke();
        }
        ctxH.globalAlpha = 1.0;
        ctxR.globalAlpha = 1.0;

        // Crisp organic crumpled origami cross-creases on the paper wings
        for (let i = 0; i < 24; i++) {
          const x0 = pRand() * 512;
          const y0 = pRand() * 512;
          const ang = (pRand() - 0.5) * 1.4;
          const len = 50 + pRand() * 140;
          const x1 = x0 + Math.cos(ang) * len;
          const y1 = y0 + Math.sin(ang) * len;

          ctxH.beginPath();
          ctxH.moveTo(x0, y0);
          ctxH.lineTo(x1, y1);
          ctxH.strokeStyle = i % 2 === 0 ? '#a8a8a8' : '#585858';
          ctxH.globalAlpha = 0.36;
          ctxH.lineWidth = 2.4;
          ctxH.stroke();

          ctx.beginPath();
          ctx.moveTo(x0 * 2, y0 * 2);
          ctx.lineTo(x1 * 2, y1 * 2);
          ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,255,255,0.16)' : 'rgba(130,124,128,0.10)';
          ctx.lineWidth = 3.2;
          ctx.stroke();
        }

        // Luxury Korean floral film delicate pearlescent champagne-rose edge trim along top border
        ctx.fillStyle = 'rgba(232, 205, 198, 0.48)';
        ctx.fillRect(0, 14, size, 5);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
        ctx.fillRect(0, 0, size, 12);

        return {
          map: configureTexture(cCol, true, false),
          normalMap: heightCanvasToNormalTexture(cH, 2.0, false),
          roughnessMap: configureTexture(cRough, false, false)
        };
      }

      function createRibbedWrapMaps() {
        const size = 1024;
        const cCol = document.createElement('canvas');
        cCol.width = size;
        cCol.height = size;
        const ctxC = cCol.getContext('2d');

        const cH = document.createElement('canvas');
        cH.width = 512;
        cH.height = 512;
        const ctxH = cH.getContext('2d');

        ctxC.fillStyle = '#e5e2df';
        ctxC.fillRect(0, 0, size, size);
        ctxH.fillStyle = '#808080';
        ctxH.fillRect(0, 0, 512, 512);

        // Ultra-crisp fine corrugated diagonal flutes
        for (let i = -size; i < size * 2; i += 10) {
          ctxC.beginPath();
          ctxC.moveTo(i, 0);
          ctxC.lineTo(i + size, size);
          ctxC.strokeStyle = 'rgba(255, 255, 255, 0.85)';
          ctxC.lineWidth = 4.0;
          ctxC.stroke();

          ctxC.beginPath();
          ctxC.moveTo(i + 5, 0);
          ctxC.lineTo(i + 5 + size, size);
          ctxC.strokeStyle = 'rgba(148, 143, 142, 0.48)';
          ctxC.lineWidth = 3.2;
          ctxC.stroke();
        }

        for (let i = -512; i < 1024; i += 5) {
          ctxH.beginPath();
          ctxH.moveTo(i, 0);
          ctxH.lineTo(i + 512, 512);
          ctxH.strokeStyle = '#e8e8e8';
          ctxH.lineWidth = 2.2;
          ctxH.stroke();

          ctxH.beginPath();
          ctxH.moveTo(i + 2.5, 0);
          ctxH.lineTo(i + 2.5 + 512, 512);
          ctxH.strokeStyle = '#262626';
          ctxH.lineWidth = 2.0;
          ctxH.stroke();
        }

        return {
          map: configureTexture(cCol, true, true),
          normalMap: heightCanvasToNormalTexture(cH, 2.8, true)
        };
      }

      function createSatinRibbonMaps() {
        const size = 512;
        const cCol = document.createElement('canvas');
        cCol.width = size;
        cCol.height = size;
        const ctxC = cCol.getContext('2d');

        const cH = document.createElement('canvas');
        cH.width = 512;
        cH.height = 512;
        const ctxH = cH.getContext('2d');

        const cRough = document.createElement('canvas');
        cRough.width = 256;
        cRough.height = 256;
        const ctxR = cRough.getContext('2d');

        // Luminous silk gradient across ribbon width (bright lustrous center, slightly deeper hemmed borders)
        const wGrad = ctxC.createLinearGradient(0, 0, size, 0);
        wGrad.addColorStop(0.0,  '#d6ccd0');
        wGrad.addColorStop(0.05, '#f2eaed');
        wGrad.addColorStop(0.08, '#ffffff');
        wGrad.addColorStop(0.50, '#ffffff');
        wGrad.addColorStop(0.92, '#ffffff');
        wGrad.addColorStop(0.95, '#f2eaed');
        wGrad.addColorStop(1.0,  '#d6ccd0');
        ctxC.fillStyle = wGrad;
        ctxC.fillRect(0, 0, size, size);

        // Fine diagonal satin twill silk sheen threads
        ctxH.fillStyle = '#808080';
        ctxH.fillRect(0, 0, 512, 512);

        for (let y = 0; y < 512; y += 2) {
          ctxH.fillStyle = y % 4 === 0 ? '#9c9c9c' : '#646464';
          ctxH.fillRect(0, y, 512, 1);
          if (y % 6 === 0) {
            ctxC.fillStyle = 'rgba(255,255,255,0.08)';
            ctxC.fillRect(0, y, 512, 1);
          }
        }
        for (let x = 0; x < 512; x += 3) {
          ctxH.fillStyle = x % 6 === 0 ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.12)';
          ctxH.fillRect(x, 0, 1, 512);
        }

        // Authentic stitched florist satin selvedge edge piping on left & right borders!
        [14, size - 22].forEach((edgeX) => {
          ctxC.fillStyle = 'rgba(255, 255, 255, 0.42)';
          ctxC.fillRect(edgeX, 0, 8, size);
          ctxH.fillStyle = '#d0d0d0';
          ctxH.fillRect(edgeX, 0, 8, 512);
          for (let sy = 0; sy < 512; sy += 8) {
            ctxH.fillStyle = '#383838';
            ctxH.fillRect(edgeX + 2, sy, 4, 3);
            ctxC.fillStyle = 'rgba(140, 90, 110, 0.22)';
            ctxC.fillRect(edgeX + 2, sy, 4, 3);
          }
        });

        // Roughness map: ultra-glossy silk center (~0.18), slightly more matte woven selvedge edges (~0.42)
        const rGrad = ctxR.createLinearGradient(0, 0, 256, 0);
        rGrad.addColorStop(0.0,  '#787878');
        rGrad.addColorStop(0.07, '#343434');
        rGrad.addColorStop(0.50, '#2a2a2a');
        rGrad.addColorStop(0.93, '#343434');
        rGrad.addColorStop(1.0,  '#787878');
        ctxR.fillStyle = rGrad;
        ctxR.fillRect(0, 0, 256, 256);

        return {
          map: configureTexture(cCol, true, true),
          normalMap: heightCanvasToNormalTexture(cH, 1.85, true),
          roughnessMap: configureTexture(cRough, false, true)
        };
      }

      // ============================================================
      // Subsurface Scattering (SSS) & Velvety Micro-Sheen GLSL Shader
      // ============================================================
      function applyBotanicalSSS(material, sssHex, strength) {
        const sssColor = new THREE.Color(sssHex);
        material.userData.sssColor = sssColor;
        material.onBeforeCompile = function (shader) {
          shader.uniforms.uSSSColor = { value: material.userData.sssColor };
          shader.uniforms.uSSSStrength = { value: strength };
          shader.fragmentShader = 'uniform vec3 uSSSColor;\nuniform float uSSSStrength;\n' + shader.fragmentShader;
          shader.fragmentShader = shader.fragmentShader.replace(
            '#include <dithering_fragment>',
            `
            vec3 nView = normalize(normal);
            vec3 vDir = normalize(vViewPosition);
            float ndotv = abs(dot(nView, vDir));
            float fresnel = pow(1.0 - ndotv, 2.6);
            float wrapSSS = clamp(0.32 + 0.68 * (1.0 - ndotv), 0.0, 1.0);
            gl_FragColor.rgb += uSSSColor * (fresnel * 0.28 + wrapSSS * 0.075) * uSSSStrength;
            #include <dithering_fragment>
            `
          );
        };
      }

      // ============================================================
      // High-Detail Plump Dutch Tulip Geometry (with Vertex AO)
      // ============================================================
      function createDutchTulipPetalGeometry(isOuter, seedOffset) {
        const q = mulberry32(Math.floor(seedOffset * 100003) + (isOuter ? 7 : 3));
        const skew = (q() - 0.5) * 0.09, curl = (q() - 0.35) * 0.10, point = 0.025 + q() * 0.06;
        const tone = 0.9 + q() * 0.14, warm = (q() - 0.5) * 0.08, p1 = q() * 6.28, p2 = q() * 6.28;
        const segU = 22;
        const segV = 30;
        const positions = [];
        const uvs = [];
        const colors = [];
        const indices = [];

        const length = isOuter ? 0.96 : 0.91;
        const maxWidth = isOuter ? 0.52 : 0.46;
        const cupDepth = isOuter ? 0.28 : 0.24;

        for (let iv = 0; iv <= segV; iv++) {
          const v = iv / segV;
          // Plump, generous real Dutch tulip petal silhouette (wide overlapping belly, soft rounded top)
          const widthProfile =
            Math.pow(Math.max(0, Math.sin(Math.pow(v, 0.7) * Math.PI * 0.985)), 0.56) *
            (0.98 + 0.12 * Math.sin(v * Math.PI));

          const y = v * length;
          const bellyZ = Math.sin(Math.pow(v, 0.78) * Math.PI) * cupDepth;
          const inwardEmbrace = -Math.pow(Math.max(0, v - 0.48) / 0.52, 1.65) * (isOuter ? 0.14 : 0.17);

          // Rich botanical cavity AO
          const ao = 0.58 + 0.42 * smoothstep(0.0, 0.66, v);

          for (let iu = 0; iu <= segU; iu++) {
            const u = (iu / segU) * 2 - 1;
            const x = u * maxWidth * widthProfile * (1 + 0.035 * Math.sin(v * 11 + p1) * u) + skew * v * v;

            const edgeWrap = -(u * u) * 0.22 * Math.sin(v * Math.PI) * (isOuter ? 1.0 : 1.12);
            const midrib = Math.exp(-u * u * 18) * 0.017 * Math.sin(v * Math.PI);
            const lipRuffle =
              Math.sin(u * 4.5 + seedOffset) * 0.009 * Math.pow(v, 2.1) +
              Math.cos(u * 9.0 + seedOffset * 1.4) * 0.0035 * Math.pow(v, 3.0);

            const edge = Math.pow(Math.abs(u), 4);
            const z = bellyZ + inwardEmbrace + edgeWrap + midrib + lipRuffle * 1.7
              + curl * edge * v + 0.014 * edge * Math.sin(v * 17 + p2 + u * 2)
              + 0.004 * Math.sin(u * 23 + p1) * v;
            positions.push(x, y + point * Math.pow(1 - Math.abs(u), 2.5) * Math.pow(v, 7), z);
            uvs.push((u + 1) * 0.5, v);
            const streak = 1 + 0.07 * Math.sin(u * 13 + p1 + Math.sin(v * 5 + p2)) * v;
            const c0 = ao * tone * streak;
            colors.push(c0 * (1 + warm), c0 * 0.98, c0 * (1 - warm));
          }
        }

        const row = segU + 1;
        for (let iv = 0; iv < segV; iv++) {
          for (let iu = 0; iu < segU; iu++) {
            const a = iv * row + iu;
            const b = a + 1;
            const c = a + row;
            const d = c + 1;
            indices.push(a, b, d, a, d, c);
          }
        }

        const geom = new THREE.BufferGeometry();
        geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
        geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
        geom.setIndex(indices);
        geom.computeVertexNormals();
        return geom;
      }

      function createPointedLeafGeometry(length, maxWidth, archAmount, twistAmount) {
        const segU = 8;
        const segV = 16;
        const positions = [];
        const uvs = [];
        const colors = [];
        const indices = [];

        for (let iv = 0; iv <= segV; iv++) {
          const v = iv / segV;
          const width = maxWidth * Math.sin(Math.pow(v, 0.72) * Math.PI) * (1 - 0.18 * v);
          const y = v * length - Math.pow(Math.max(0, v - 0.5), 2.0) * archAmount * 0.38;
          const archZ = Math.pow(v, 1.7) * archAmount;
          const twist = v * twistAmount;
          const cosT = Math.cos(twist);
          const sinT = Math.sin(twist);

          const ao = 0.42 + 0.58 * smoothstep(0.0, 0.62, v);

          for (let iu = 0; iu <= segU; iu++) {
            const u = (iu / segU) * 2 - 1;
            const lx = u * width;
            const lz = Math.abs(u) * 0.11 * Math.sin(v * Math.PI)
              + 0.035 * Math.pow(Math.abs(u), 3) * Math.sin(v * 15 + length * 9 + u);
            const ripple = Math.sin(v * Math.PI * 3.0) * 0.012 * Math.abs(u);
            const rx = lx * cosT - lz * sinT;
            const rz = lx * sinT + lz * cosT + archZ + ripple;
            positions.push(rx, y, rz);
            uvs.push((u + 1) * 0.5, v);
            const lt = 0.82 + 0.3 * ((length * 7.31) % 1);
            colors.push(ao * lt * (1 + 0.12 * v), ao * lt, ao * lt * 0.92);
          }
        }

        const row = segU + 1;
        for (let iv = 0; iv < segV; iv++) {
          for (let iu = 0; iu < segU; iu++) {
            const a = iv * row + iu;
            const b = a + 1;
            const c = a + row;
            const d = c + 1;
            indices.push(a, b, d, a, d, c);
          }
        }

        const geom = new THREE.BufferGeometry();
        geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
        geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
        geom.setIndex(indices);
        geom.computeVertexNormals();
        return geom;
      }

      function createFloristWingSheetGeometry(arcSpan, topRadius, waistRadius, bottomRadius, heightTop, heightWaist, heightBottom, phase, wingCornerPeak) {
        const segU = 34;
        const segV = 30;
        const positions = [];
        const uvs = [];
        const colors = [];
        const indices = [];

        for (let iv = 0; iv <= segV; iv++) {
          const v = iv / segV;
          let y, r;
          const distFromWaist = Math.abs(v - 0.36);

          if (v < 0.36) {
            const t = v / 0.36;
            y = heightBottom + (heightWaist - heightBottom) * t;
            // Sculptural ruffled lower paper skirt below the satin bow
            r = bottomRadius + (waistRadius - bottomRadius) * Math.pow(smoothstep(0, 1, t), 0.9);
          } else {
            const t = (v - 0.36) / 0.64;
            y = heightWaist + (heightTop - heightWaist) * t;
            r = waistRadius + (topRadius - waistRadius) * Math.pow(t, 0.78);
          }

          for (let iu = 0; iu <= segU; iu++) {
            const u = iu / segU;
            const centered = u * 2 - 1;
            const angle = centered * arcSpan * 0.5;

            // Crisp architectural florist diamond/trapezoid wing corner at top
            const cornerShape = Math.pow(Math.max(0, (v - 0.40) / 0.60), 1.15) * (1 - Math.abs(centered)) * wingCornerPeak;
            // Slightly asymmetrical diamond points along bottom ruffled skirt
            const skirtCorner = v < 0.36 ? Math.pow((0.36 - v) / 0.36, 1.3) * (1 - Math.abs(centered)) * -0.22 : 0.0;

            // Deep accordion pinch pleats tight around the ribbon waist, fanning out into crisp diagonal creases!
            const waistTightness = Math.exp(-distFromWaist * distFromWaist * 18.0);
            const tightPleat = Math.sin(u * Math.PI * 9.0 + phase) * 0.042 * waistTightness;
            const wingFold = Math.abs(Math.sin(u * Math.PI * 3.0 + phase)) * 0.072 * distFromWaist * 1.9;
            const microCrinkle = Math.sin(u * Math.PI * 11.0 + v * 7.0 + phase) * 0.014 * distFromWaist;

            const finalR = r + tightPleat + wingFold + microCrinkle + (0.022 * Math.sin(u * 19 + v * 9 + phase) + 0.014 * Math.sin(u * 37 - v * 23)) * v;

            // Crisp folded top cuff curl (subtle outward roll on upper edge)
            const topLipFlare = v > 0.92 ? Math.pow((v - 0.92) / 0.08, 1.5) * 0.045 : 0.0;

            // Rich baked Ambient Occlusion inside waist gathers & fold valleys!
            const valleyAO = 0.88 + 0.12 * Math.sin(u * Math.PI * 9.0 + phase) * waistTightness;
            const waistAO = 0.76 + 0.24 * smoothstep(0.06, 0.48, distFromWaist);
            const ao = Math.min(1.0, valleyAO * waistAO);

            positions.push(
              Math.sin(angle) * (finalR + topLipFlare),
              y + cornerShape + skirtCorner,
              Math.cos(angle) * (finalR + topLipFlare)
            );
            uvs.push(u, v);
            colors.push(ao, ao * 0.99, ao * 0.995);
          }
        }

        const row = segU + 1;
        for (let iv = 0; iv < segV; iv++) {
          for (let iu = 0; iu < segU; iu++) {
            const a = iv * row + iu;
            const b = a + 1;
            const c = a + row;
            const d = c + 1;
            indices.push(a, b, d, a, d, c);
          }
        }

        const geom = new THREE.BufferGeometry();
        geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
        geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
        geom.setIndex(indices);
        geom.computeVertexNormals();
        return geom;
      }

      function createRibbonStripGeometry(curve, segments, width, options) {
        const opts = options || {};
        const isLoop = !!opts.isLoop;
        const swallowtail = !!opts.swallowtail;
        const segW = 8; // Cross-section subdivisions for soft silk pillowing & pinched folds!
        const frames = curve.computeFrenetFrames(segments, false);
        const positions = [];
        const uvs = [];
        const colors = [];
        const indices = [];

        for (let i = 0; i <= segments; i++) {
          const t = i / segments;
          const pt = curve.getPointAt(t);
          const T = frames.tangents[i];
          const N = frames.normals[i];
          const B = frames.binormals[i];

          // Realistic florist ribbon pinch: narrows & pleats tightly right at the bow knot!
          let pinch;
          if (isLoop) {
            pinch = 0.34 + 0.66 * Math.sin(t * Math.PI);
          } else {
            pinch = 0.42 + 0.58 * smoothstep(0.0, 0.24, t);
          }
          const halfW = width * 0.5 * pinch;
          const knotAO = isLoop
            ? (0.68 + 0.32 * Math.sin(t * Math.PI))
            : (0.72 + 0.28 * smoothstep(0.0, 0.25, t));

          for (let j = 0; j <= segW; j++) {
            const u = j / segW; // 0..1 across width
            const c = u * 2 - 1; // -1..1
            // Soft silk dome arch + delicate pinch crease near knot
            const arch = (1 - c * c) * 0.022 * pinch;
            const knotCrease = Math.sin(c * Math.PI * 2.5) * 0.014 * (1 - pinch);

            // Classic florist V-cut swallowtail notch at the very tip of hanging tails!
            let tipPull = 0.0;
            if (swallowtail && t > 0.88) {
              const tailT = (t - 0.88) / 0.12;
              tipPull = -(1 - Math.abs(c)) * 0.14 * tailT;
            }

            const pos = new THREE.Vector3()
              .copy(pt)
              .addScaledVector(B, c * halfW)
              .addScaledVector(N, arch + knotCrease)
              .addScaledVector(T, tipPull);

            positions.push(pos.x, pos.y, pos.z);
            uvs.push(u, t * (isLoop ? 3.0 : 4.0));
            const creaseAO = knotAO * (0.94 + 0.06 * (1 - c * c));
            colors.push(creaseAO, creaseAO, creaseAO);
          }
        }

        const row = segW + 1;
        for (let i = 0; i < segments; i++) {
          for (let j = 0; j < segW; j++) {
            const a = i * row + j;
            const b = a + 1;
            const c = a + row;
            const d = c + 1;
            indices.push(a, b, d, a, d, c);
          }
        }

        const geom = new THREE.BufferGeometry();
        geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
        geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
        geom.setIndex(indices);
        geom.computeVertexNormals();
        return geom;
      }

      // ============================================================
      // Tightly Fitted High-Res Shadow Studio Lighting
      // ============================================================
      const hemiLight = new THREE.HemisphereLight(0xffe4be, 0x2b1d15, 0.58);
      scene.add(hemiLight);

      const keyLight = new THREE.DirectionalLight(0xffc478, 1.48);
      keyLight.position.set(-4.5, 8.2, 6.2);
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 2.5;
      keyLight.shadow.camera.far = 20;
      keyLight.shadow.camera.left = -3.6;
      keyLight.shadow.camera.right = 3.6;
      keyLight.shadow.camera.top = 4.2;
      keyLight.shadow.camera.bottom = -3.6;
      keyLight.shadow.bias = -0.0004;
      keyLight.shadow.normalBias = 0.022;
      scene.add(keyLight);

      const fillLight = new THREE.DirectionalLight(0xffa488, 0.46);
      fillLight.position.set(5.8, 3.6, 4.5);
      scene.add(fillLight);

      const rimLight = new THREE.DirectionalLight(0xffd47a, 1.25);
      rimLight.position.set(0.8, 5.4, -6.8);
      scene.add(rimLight);

      // ============================================================
      // Normal-Mapped & SSS-Shaded Materials
      // ============================================================
      const petalNormalTex = createPetalNormalMap();
      const leafMaps = createLeafMaps();
      const matteWrapMaps = createMatteWrapMaps();
      const ribbedWrapMaps = createRibbedWrapMaps();
      const satinMaps = createSatinRibbonMaps();

      const petalMaterials = [];
      for (let i = 0; i < 4; i++) {
        const v = PALETTES.velvet.variants[i];
        const mat = new THREE.MeshPhysicalMaterial({
          map: createTulipPetalTexture(v, i),
          normalMap: petalNormalTex,
          normalScale: new THREE.Vector2(0.42, 0.42),
          vertexColors: true,
          roughness: 0.62,
          metalness: 0.0,
          clearcoat: 0.06,
          clearcoatRoughness: 0.55,
          reflectivity: 0.3,
          envMapIntensity: 0.6,
          side: THREE.DoubleSide
        });
        applyBotanicalSSS(mat, v.sss, 1.0);
        petalMaterials.push(mat);
      }

      const stemMat = new THREE.MeshPhysicalMaterial({
        color: 0x356130,
        roughness: 0.48,
        clearcoat: 0.16,
        envMapIntensity: 0.7
      });

      const calyxMat = new THREE.MeshPhysicalMaterial({
        color: 0x45733c,
        roughness: 0.46
      });

      const leafMat = new THREE.MeshPhysicalMaterial({
        map: leafMaps.map,
        normalMap: leafMaps.normalMap,
        normalScale: new THREE.Vector2(0.48, 0.48),
        vertexColors: true,
        roughness: 0.42,
        metalness: 0.0,
        clearcoat: 0.08,
        clearcoatRoughness: 0.5,
        envMapIntensity: 0.85,
        side: THREE.DoubleSide
      });
      applyBotanicalSSS(leafMat, '#68a84a', 0.45);

      const whiteWrapMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(PALETTES.velvet.wrapColor),
        map: matteWrapMaps.map,
        normalMap: matteWrapMaps.normalMap,
        normalScale: new THREE.Vector2(0.85, 0.85),
        roughnessMap: matteWrapMaps.roughnessMap,
        vertexColors: true,
        roughness: 0.72,
        metalness: 0.0,
        clearcoat: 0.14,
        clearcoatRoughness: 0.54,
        transparent: false,
        opacity: 1.0,
        envMapIntensity: 0.34,
        side: THREE.DoubleSide
      });
      // Keep white matte paper crisp & sculptural without additive blowout

      const ribbedWrapMat = new THREE.MeshPhysicalMaterial({
        color: 0xe6e3e0,
        map: ribbedWrapMaps.map,
        normalMap: ribbedWrapMaps.normalMap,
        normalScale: new THREE.Vector2(1.25, 1.25),
        vertexColors: true,
        roughness: 0.52,
        metalness: 0.0,
        clearcoat: 0.18,
        transparent: false,
        opacity: 1.0,
        envMapIntensity: 0.42,
        side: THREE.DoubleSide
      });

      const ribbonMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(PALETTES.velvet.ribbon),
        map: satinMaps.map,
        normalMap: satinMaps.normalMap,
        normalScale: new THREE.Vector2(0.65, 0.65),
        roughnessMap: satinMaps.roughnessMap,
        vertexColors: true,
        roughness: 0.34,
        metalness: 0.08,
        clearcoat: 0.45,
        clearcoatRoughness: 0.24,
        reflectivity: 0.96,
        transparent: false,
        opacity: 1.0,
        envMapIntensity: 1.15,
        side: THREE.DoubleSide
      });
      applyBotanicalSSS(ribbonMat, '#ff94b8', 0.48);

      const dewMat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: 0.015,
        metalness: 0.02,
        clearcoat: 1.0,
        clearcoatRoughness: 0.015,
        reflectivity: 1.0,
        envMapIntensity: 2.3,
        transparent: true,
        opacity: 0.85
      });

      const pistilMat = new THREE.MeshStandardMaterial({ color: 0xe6d97a, roughness: 0.52 });
      const filamentMat = new THREE.MeshStandardMaterial({ color: 0xf4ecd0, roughness: 0.48 });
      const antherMat = new THREE.MeshStandardMaterial({ color: 0x3b2029, roughness: 0.78 });

      const innerPetalGeoms = [
        createDutchTulipPetalGeometry(false, 0.3),
        createDutchTulipPetalGeometry(false, 2.4),
        createDutchTulipPetalGeometry(false, 4.7)
      ];
      const outerPetalGeoms = [
        createDutchTulipPetalGeometry(true, 1.2),
        createDutchTulipPetalGeometry(true, 3.5),
        createDutchTulipPetalGeometry(true, 5.2)
      ];
      const dewGeom = new THREE.SphereGeometry(0.02, 14, 14);
      const pistilGeom = new THREE.CylinderGeometry(0.026, 0.036, 0.22, 10);
      const stigmaLobeGeom = new THREE.SphereGeometry(0.022, 8, 8);
      const filamentGeom = new THREE.CylinderGeometry(0.007, 0.009, 0.18, 6);
      const antherGeom = new THREE.SphereGeometry(0.022, 8, 8);
      antherGeom.scale(0.75, 1.65, 0.65);
      const calyxGeom = new THREE.SphereGeometry(0.075, 14, 10);
      calyxGeom.scale(1, 0.85, 1);

      // ============================================================
      // Build Abundant 45-Tulip Florist Bouquet
      // ============================================================
      const bouquetRoot = new THREE.Group();
      bouquetRoot.position.y = 0.22;
      scene.add(bouquetRoot);

      const wrapGroup = new THREE.Group();
      bouquetRoot.add(wrapGroup);

      const stemsGroup = new THREE.Group();
      bouquetRoot.add(stemsGroup);

      const tulipsData = [];
      const leavesData = [];

      const TULIP_COUNT = 50;
      const goldenAngle = 2.399963229728653;

      for (let idx = 0; idx < TULIP_COUNT; idx++) {
        const frac = (idx + 0.5) / TULIP_COUNT;
        const r = Math.sqrt(frac) * 1.54 + randRange(-0.04, 0.04);
        const angle = idx * goldenAngle + randRange(-0.08, 0.08);
        const domeY = 1.98 - 0.44 * Math.pow(r / 1.60, 1.75) + randRange(-0.06, 0.06);
        const tilt = 0.06 + (r / 1.60) * 0.48 + randRange(-0.04, 0.04);
        const scale = randRange(0.78, 1.04);

        const isWhite = (idx % 7 === 1 || idx % 11 === 4 || idx === 3 || idx === 22);
        const matIdx = isWhite ? 3 : (idx % 3);

        const tulipGroup = new THREE.Group();
        stemsGroup.add(tulipGroup);

        const topX = Math.cos(angle) * r;
        const topZ = Math.sin(angle) * r;
        const topY = domeY;

        const waistX = Math.cos(angle + 0.25) * (r * 0.15);
        const waistZ = Math.sin(angle + 0.25) * (r * 0.15);
        const baseX = -Math.cos(angle) * (r * 0.18);
        const baseZ = -Math.sin(angle) * (r * 0.18);

        const stemCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(baseX, -2.25, baseZ),
          new THREE.Vector3(waistX, -1.12, waistZ),
          new THREE.Vector3((topX + waistX) * 0.52, topY * 0.35, (topZ + waistZ) * 0.52),
          new THREE.Vector3(topX, topY, topZ)
        ]);

        const stemMesh = new THREE.Mesh(
          new THREE.TubeGeometry(stemCurve, 18, 0.036 * scale, 10, false),
          stemMat
        );
        tulipGroup.add(stemMesh);

        const headGroup = new THREE.Group();
        headGroup.position.set(topX, topY, topZ);

        const radialDir = new THREE.Vector3(topX, 0, topZ).normalize();
        if (radialDir.lengthSq() < 0.001) radialDir.set(1, 0, 0);
        const tiltAxis = new THREE.Vector3(0, 1, 0).cross(radialDir).normalize();
        headGroup.quaternion.setFromAxisAngle(tiltAxis, tilt);
        headGroup.rotateY(randRange(0, Math.PI * 2));
        tulipGroup.add(headGroup);

        const calyx = new THREE.Mesh(calyxGeom, calyxMat);
        calyx.position.y = 0.015;
        headGroup.add(calyx);

        // Detailed 3-lobed tulip pistil & 6 pollen-dusted stamens
        const centerGroup = new THREE.Group();
        centerGroup.position.y = 0.12;
        centerGroup.add(new THREE.Mesh(pistilGeom, pistilMat));
        for (let k = 0; k < 3; k++) {
          const ka = (k / 3) * Math.PI * 2;
          const lobe = new THREE.Mesh(stigmaLobeGeom, pistilMat);
          lobe.position.set(Math.cos(ka) * 0.016, 0.115, Math.sin(ka) * 0.016);
          centerGroup.add(lobe);
        }
        for (let s = 0; s < 6; s++) {
          const sa = (s / 6) * Math.PI * 2;
          const stam = new THREE.Group();
          stam.rotation.y = sa;
          const fil = new THREE.Mesh(filamentGeom, filamentMat);
          fil.position.set(0, 0.02, 0.052);
          fil.rotation.x = 0.12;
          stam.add(fil);
          const ant = new THREE.Mesh(antherGeom, antherMat);
          ant.position.set(0, 0.11, 0.066);
          stam.add(ant);
          centerGroup.add(stam);
        }
        headGroup.add(centerGroup);

        const mat = petalMaterials[matIdx];
        const petals = [];
        const maturity = randRange(0.3, 1.35);

        for (let p = 0; p < 6; p++) {
          const isOuter = p >= 3;
          const slot = p % 3;
          const petalPivot = new THREE.Group();
          petalPivot.rotation.y = (slot / 3) * Math.PI * 2 + (isOuter ? Math.PI / 3 : 0) + randRange(-0.08, 0.08);

          const hinge = new THREE.Group();
          hinge.position.set(0, 0.02, isOuter ? 0.044 : 0.024);

          const geom = createDutchTulipPetalGeometry(isOuter, idx * 1.37 + p * 0.71 + 0.3);
          const petalMesh = new THREE.Mesh(geom, mat);
          petalMesh.scale.set(randRange(0.95, 1.07), randRange(0.95, 1.07), 1.0);
          petalMesh.castShadow = true;
          petalMesh.receiveShadow = true;
          hinge.add(petalMesh);

          // Crystal morning dewdrops on select outer petals
          if (isOuter && rand() < 0.34) {
            const dropCount = rand() < 0.3 ? 2 : 1;
            for (let d = 0; d < dropCount; d++) {
              const dew = new THREE.Mesh(dewGeom, dewMat);
              const pa = geom.attributes.position, na = geom.attributes.normal;
              const vi = Math.floor(randRange(12, 24)) * 23 + Math.floor(randRange(7, 16));
              dew.position.set(
                pa.getX(vi) * petalMesh.scale.x + na.getX(vi) * 0.008,
                pa.getY(vi) * petalMesh.scale.y + na.getY(vi) * 0.008,
                pa.getZ(vi) + na.getZ(vi) * 0.008);
              dew.scale.set(randRange(0.8, 1.25), randRange(0.95, 1.4), randRange(0.55, 0.8));
              hinge.add(dew);
            }
          }

          petalPivot.rotation.z = randRange(-0.06, 0.06);
          petalPivot.add(hinge);
          headGroup.add(petalPivot);

          petals.push({
            hinge,
            closedAngle: isOuter ? -0.14 : -0.20,
            openAngle: (isOuter ? 0.22 : 0.10) * maturity + randRange(-0.02, 0.03)
          });
        }

        tulipsData.push({
          baseQuat: headGroup.quaternion.clone(),
          headGroup,
          basePos: new THREE.Vector3(topX, topY, topZ),
          baseScale: scale,
          petals,
          swayPhase: randRange(0, Math.PI * 2),
          swaySpeed: randRange(0.65, 1.0),
          bloomDelay: frac * 0.18
        });

        // Lush pointed green leaves nestled tightly between every tulip
        const leavesPerFlower = idx < 22 ? 2 : 1;
        for (let l = 0; l < leavesPerFlower; l++) {
          const leafAngle = angle + (l === 0 ? 0.45 : -0.52) + randRange(-0.2, 0.2);
          const leafLen = randRange(1.95, 2.35);
          const leafW = randRange(0.18, 0.25);
          const leafArch = randRange(0.10, 0.22);

          const leafGeom = createPointedLeafGeometry(leafLen, leafW, leafArch, randRange(-0.18, 0.18));
          const leafMesh = new THREE.Mesh(leafGeom, leafMat);
          leafMesh.castShadow = true;
          leafMesh.receiveShadow = true;

          const leafPivot = new THREE.Group();
          // Root every leaf deep inside the opaque wrapping paper cone so only lush pointed upper leaves emerge between buds!
          leafPivot.position.set(
            topX * 0.42 + Math.cos(leafAngle) * 0.08,
            randRange(0.10, 0.42),
            topZ * 0.42 + Math.sin(leafAngle) * 0.08
          );
          leafPivot.rotation.y = -leafAngle + Math.PI / 2;
          leafPivot.rotation.x = 0.05 + (r / 1.50) * 0.28 + randRange(-0.04, 0.05);
          leafPivot.add(leafMesh);

          if (rand() < 0.18) {
            const lDew = new THREE.Mesh(dewGeom, dewMat);
            lDew.position.set(randRange(-0.04, 0.04), leafLen * 0.72, 0.06);
            lDew.scale.set(0.85, 1.15, 0.65);
            leafPivot.add(lDew);
          }

          stemsGroup.add(leafPivot);
          leavesData.push({
            pivot: leafPivot,
            baseRotX: leafPivot.rotation.x,
            phase: randRange(0, Math.PI * 2)
          });
        }
      }

      // Gypsophila sprigs
        const budGeo = new THREE.IcosahedronGeometry(0.026, 1);
        const budMat = new THREE.MeshStandardMaterial({ color: 0xfffaf0, roughness: 0.9, emissive: 0x2a2622 });
        const twigMat = new THREE.MeshStandardMaterial({ color: 0x6f8a55, roughness: 0.8 });
        const buds = new THREE.InstancedMesh(budGeo, budMat, 620);
        const dummy = new THREE.Object3D();
        let n = 0;
        for (let k = 0; k < 31; k++) {
          const a = k * goldenAngle + 0.7, rr = 0.45 + Math.sqrt(k / 31) * 1.45;
          const c = new THREE.Vector3(Math.cos(a) * rr, 2.34 - 0.42 * Math.pow(rr / 1.7, 2) + randRange(-0.15, 0.12), Math.sin(a) * rr);
          const root = new THREE.Vector3(c.x * 0.35, 0.5, c.z * 0.35);
          for (let j = 0; j < 20; j++) {
            dummy.position.set(c.x + randRange(-0.17, 0.17), c.y + randRange(-0.12, 0.13), c.z + randRange(-0.17, 0.17));
            dummy.scale.setScalar(randRange(0.55, 1.25));
            dummy.updateMatrix();
            buds.setMatrixAt(n++, dummy.matrix);
            if (j % 3 === 0) {
              const mid = root.clone().lerp(dummy.position, 0.6);
              mid.y += 0.1;
              stemsGroup.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(root, mid, dummy.position.clone()), 8, 0.004, 4, false), twigMat));
            }
          }
        }
        stemsGroup.add(buds);

        // Eucalyptus branches around the edge
        const eucGeo = new THREE.CircleGeometry(0.12, 18);
        const eucMat = new THREE.MeshStandardMaterial({ color: 0x78968a, roughness: 0.75, side: THREE.DoubleSide });
        for (let k = 0; k < 9; k++) {
          const a = k / 9 * Math.PI * 2 + 0.3;
          const tip = new THREE.Vector3(Math.cos(a) * 2.15, randRange(1.3, 2.2), Math.sin(a) * 2.15);
          const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, -0.8, 0), new THREE.Vector3(tip.x * 0.45, tip.y + 0.3, tip.z * 0.45), tip);
          stemsGroup.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.012, 5, false), twigMat));
          for (let j = 0; j < 14; j++) {
            const leaf = new THREE.Mesh(eucGeo, eucMat);
            leaf.position.copy(curve.getPoint(0.45 + j * 0.04));
            leaf.position.x += (j % 2 ? 0.08 : -0.08);
            leaf.rotation.set(randRange(-1.3, 0.3), a + randRange(-1, 1), randRange(-0.6, 0.6));
            leaf.scale.setScalar(1.15 - j * 0.045);
            leaf.castShadow = true;
            stemsGroup.add(leaf);
          }
        }

        // Soft contact shadow so the bouquet does not float
        const sc = document.createElement('canvas');
        sc.width = sc.height = 256;
        const sx = sc.getContext('2d');
        const sg = sx.createRadialGradient(128, 128, 5, 128, 128, 128);
        sg.addColorStop(0, 'rgba(0,0,0,0.7)');
        sg.addColorStop(1, 'rgba(0,0,0,0)');
        sx.fillStyle = sg;
        sx.fillRect(0, 0, 256, 256);
        const floorShadow = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
        floorShadow.rotation.x = -Math.PI / 2;
        floorShadow.position.y = -2.3;
        scene.add(floorShadow);

        // Crisp architectural matte white florist wrapping wings
      // Two-layer real florist wrap: snug inner collar hugging the tulips tightly + wide dramatic outer white wings!
      const matteWings = [
        // Snug inner collar (hugs the outer tulips with zero empty gap!)
        { angle: 0.0,            topH: 1.66, topR: 1.94, arc: 2.15, peak: 0.10 },
        { angle: 1.05,           topH: 1.82, topR: 1.98, arc: 2.05, peak: 0.18 },
        { angle: -1.05,          topH: 1.82, topR: 1.98, arc: 2.05, peak: 0.18 },
        { angle: Math.PI,        topH: 2.18, topR: 2.06, arc: 2.15, peak: 0.36 },
        // Wide dramatic architectural outer florist wings flaring behind & around
        { angle: Math.PI,        topH: 2.72, topR: 2.68, arc: 1.90, peak: 0.78 },
        { angle: Math.PI + 0.88, topH: 2.52, topR: 2.62, arc: 1.80, peak: 0.68 },
        { angle: Math.PI - 0.88, topH: 2.52, topR: 2.62, arc: 1.80, peak: 0.68 },
        { angle: 1.38,           topH: 2.10, topR: 2.48, arc: 1.72, peak: 0.42 },
        { angle: -1.38,          topH: 2.10, topR: 2.48, arc: 1.72, peak: 0.42 }
      ];

      matteWings.forEach((p, idx) => {
        const mesh = new THREE.Mesh(
          createFloristWingSheetGeometry(
            p.arc, p.topR, 0.52 + idx * 0.008, 1.02 + idx * 0.015,
            p.topH, -1.15, -2.42, idx * 1.9, p.peak
          ),
          whiteWrapMat
        );
        mesh.rotation.y = p.angle;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        wrapGroup.add(mesh);
      });

      // Signature diagonal ribbed translucent accent sheets
      const ribbedWings = [
        { angle: Math.PI + 0.42, topH: 2.82, topR: 2.55, arc: 1.15, peak: 0.82 },
        { angle: -1.48, topH: 2.08, topR: 2.56, arc: 1.05, peak: 0.52 }
      ];

      ribbedWings.forEach((p, idx) => {
        const mesh = new THREE.Mesh(
          createFloristWingSheetGeometry(
            p.arc, p.topR, 0.50, 0.96, p.topH, -1.15, -2.36, idx * 2.6, p.peak
          ),
          ribbedWrapMat
        );
        mesh.rotation.y = p.angle;
        mesh.receiveShadow = true;
        wrapGroup.add(mesh);
      });

      // Sheer pastel-pink satin ribbon & flowing bow
      const ribbonGroup = new THREE.Group();
      ribbonGroup.position.y = -1.15;
      wrapGroup.add(ribbonGroup);

      const bandGeom = new THREE.TorusGeometry(0.58, 0.058, 20, 64);
      bandGeom.scale(1, 1, 1.38);
      const bCount = bandGeom.attributes.position.count;
      const bColors = new Float32Array(bCount * 3);
      bColors.fill(0.96);
      bandGeom.setAttribute('color', new THREE.BufferAttribute(bColors, 3));
      const bandMesh = new THREE.Mesh(bandGeom, ribbonMat);
      bandMesh.rotation.x = Math.PI / 2;
      bandMesh.castShadow = true;
      ribbonGroup.add(bandMesh);

      const bandMeshUpper = new THREE.Mesh(bandGeom, ribbonMat);
      bandMeshUpper.rotation.x = Math.PI / 2 + 0.06;
      bandMeshUpper.position.y = 0.055;
      bandMeshUpper.scale.set(1.04, 1.04, 0.9);
      ribbonGroup.add(bandMeshUpper);

      const bandMeshLower = new THREE.Mesh(bandGeom, ribbonMat);
      bandMeshLower.rotation.x = Math.PI / 2 - 0.05;
      bandMeshLower.position.y = -0.055;
      bandMeshLower.scale.set(1.03, 1.03, 0.95);
      ribbonGroup.add(bandMeshLower);

      const bowGroup = new THREE.Group();
      bowGroup.position.set(0, -0.02, 0.62);
      ribbonGroup.add(bowGroup);

      // Sculpted pleated central silk knot (wrapped satin pillow with vertical pinch creases!)
      const knotCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, -0.11, -0.02),
        new THREE.Vector3(0, -0.06, 0.11),
        new THREE.Vector3(0, 0.04, 0.13),
        new THREE.Vector3(0, 0.11, 0.02),
        new THREE.Vector3(0, 0.04, -0.06)
      ]);
      const knotMesh = new THREE.Mesh(
        createRibbonStripGeometry(knotCurve, 24, 0.22, { isLoop: true }),
        ribbonMat
      );
      knotMesh.castShadow = true;
      knotMesh.receiveShadow = true;
      bowGroup.add(knotMesh);

      const bowTailMeshes = [];

      [-1, 1].forEach((side) => {
        // Outer lush sculpted silk bow loop (plump billowed profile, tightly pinched at knot)
        const outerLoopCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * 0.02, 0.02, 0.02),
          new THREE.Vector3(side * 0.28, 0.28, 0.24),
          new THREE.Vector3(side * 0.72, 0.20, 0.16),
          new THREE.Vector3(side * 0.78, -0.06, 0.05),
          new THREE.Vector3(side * 0.46, -0.22, 0.01),
          new THREE.Vector3(side * 0.14, -0.08, 0.03),
          new THREE.Vector3(side * 0.02, -0.02, 0.02)
        ]);
        const outerLoop = new THREE.Mesh(
          createRibbonStripGeometry(outerLoopCurve, 56, 0.34, { isLoop: true }),
          ribbonMat
        );
        outerLoop.castShadow = true;
        outerLoop.receiveShadow = true;
        bowGroup.add(outerLoop);

        // Inner layered silk bow loop nestled gracefully inside for rich luxury florist volume
        const innerLoopCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * 0.02, 0.01, 0.05),
          new THREE.Vector3(side * 0.22, 0.17, 0.28),
          new THREE.Vector3(side * 0.50, 0.08, 0.22),
          new THREE.Vector3(side * 0.44, -0.14, 0.10),
          new THREE.Vector3(side * 0.16, -0.07, 0.06),
          new THREE.Vector3(side * 0.02, -0.01, 0.04)
        ]);
        const innerLoop = new THREE.Mesh(
          createRibbonStripGeometry(innerLoopCurve, 44, 0.24, { isLoop: true }),
          ribbonMat
        );
        innerLoop.castShadow = true;
        innerLoop.receiveShadow = true;
        bowGroup.add(innerLoop);

        // Long gracefully flowing satin tails with authentic florist V-cut swallowtail tips!
        const tailCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * 0.05, -0.04, 0.06),
          new THREE.Vector3(side * 0.24, -0.44, 0.30),
          new THREE.Vector3(side * 0.42, -0.98, 0.46),
          new THREE.Vector3(side * 0.26, -1.56, 0.50)
        ]);
        const tailMesh = new THREE.Mesh(
          createRibbonStripGeometry(tailCurve, 44, 0.25, { swallowtail: true }),
          ribbonMat
        );
        tailMesh.castShadow = true;
        tailMesh.receiveShadow = true;
        bowGroup.add(tailMesh);
        bowTailMeshes.push({ mesh: tailMesh, side });
      });

      // Cut paper edge: a thin light rim along the top of every sheet
        const rimMat = new THREE.MeshStandardMaterial({ color: 0xe9dcc4, roughness: 0.4, metalness: 0.35 });
        wrapGroup.children.filter((m) => m.isMesh).forEach((m) => {
          const pos = m.geometry.attributes.position, pts = [];
          for (let i = pos.count - 35; i < pos.count; i++) pts.push(new THREE.Vector3().fromBufferAttribute(pos, i));
          const rim = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 90, 0.007, 5, false), rimMat);
          rim.rotation.copy(m.rotation);
          wrapGroup.add(rim);
        });

        // Crinkled sheer tissue peeking out between the flowers and the wrap
        const tissueMat = new THREE.MeshStandardMaterial({ color: 0xfff4ee, roughness: 0.85, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide, flatShading: true });
        for (let k = 0; k < 7; k++) {
          const g = createFloristWingSheetGeometry(1.25, 1.9 + (k % 2) * 0.12, 0.47, 0.6, 2.05 + (k % 3) * 0.17, -1.15, -1.7, k * 2.3, 0.3);
          const pos = g.attributes.position;
          for (let i = 0; i < pos.count; i++) {
            const h = Math.max(0, pos.getY(i) + 1.15) * 0.022;
            pos.setX(i, pos.getX(i) + Math.sin(i * 12.9 + k) * h);
            pos.setZ(i, pos.getZ(i) + Math.cos(i * 7.3 + k) * h);
          }
          g.computeVertexNormals();
          const m = new THREE.Mesh(g, tissueMat);
          m.rotation.y = k / 7 * Math.PI * 2 + 0.4;
          wrapGroup.add(m);
        }

        // Folds and fine wrinkles in the satin, deepest near the knot
        bowGroup.children.forEach((m) => {
          const g = m.geometry, pos = g.attributes.position, uv = g.attributes.uv, nr = g.attributes.normal;
          for (let i = 0; i < pos.count; i++) {
            const a = uv.getX(i), b = uv.getY(i);
            const pinch = 0.35 + 0.65 * Math.pow(Math.abs(Math.min(1, b / 4) - 0.5) * 2, 3);
            const d = Math.sin(a * Math.PI * 4) * 0.017 * pinch + Math.sin(b * 43 + a * 5) * 0.0045;
            pos.setXYZ(i, pos.getX(i) + nr.getX(i) * d, pos.getY(i) + nr.getY(i) * d, pos.getZ(i) + nr.getZ(i) * d);
          }
          g.computeVertexNormals();
        });

        // Natural jute twine wound over the ribbon, with loose ends
        const twineMat = new THREE.MeshStandardMaterial({ color: 0xb8956a, roughness: 0.95 });
        const cord = (pts, r) => {
          const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), 90, r, 7, false), twineMat);
          m.castShadow = true;
          ribbonGroup.add(m);
        };
        [-0.025, 0.025].forEach((dy) => {
          const ring = [];
          for (let i = 0; i <= 32; i++) {
            const a = i / 32 * Math.PI * 2;
            ring.push([Math.sin(a) * 0.665, dy + Math.sin(a * 3) * 0.008, Math.cos(a) * 0.665]);
          }
          cord(ring, 0.011);
        });
        [-1, 1].forEach((k) => {
          cord([[0, 0, 0.75], [k * 0.2, 0.08, 0.83], [k * 0.3, -0.04, 0.82], [0, -0.02, 0.76]], 0.01);
          cord([[0, -0.02, 0.76], [k * 0.08, -0.3, 0.86], [k * 0.2, -0.55, 0.84], [k * 0.13, -0.86, 0.9]], 0.01);
        });

        // Subtle drifting 3D petals
      const floatingPetals = [];
      const floatPetalGeom = createDutchTulipPetalGeometry(false, 1.5);
      floatPetalGeom.scale(0.22, 0.22, 0.22);

      const floatPetalMat = new THREE.MeshPhysicalMaterial({
        color: PALETTES.velvet.petalParticle,
        roughness: 0.42,
        clearcoat: 0.2,
        transparent: true,
        opacity: 0.66,
        side: THREE.DoubleSide
      });

      for (let i = 0; i < 6; i++) {
        const mesh = new THREE.Mesh(floatPetalGeom, floatPetalMat);
        const radius = randRange(3.2, 5.4);
        const angle = randRange(0, Math.PI * 2);
        const y = randRange(-2.2, 3.8);
        mesh.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
        mesh.rotation.set(randRange(0, 6), randRange(0, 6), randRange(0, 6));
        scene.add(mesh);

        floatingPetals.push({
          mesh, radius, angle, y,
          speedY: randRange(0.08, 0.18),
          speedA: randRange(0.05, 0.14) * (rand() > 0.5 ? 1 : -1),
          rotSpeed: new THREE.Vector3(randRange(-0.5, 0.5), randRange(-0.6, 0.6), randRange(-0.4, 0.4)),
          wobble: randRange(0, Math.PI * 2)
        });
      }

      // ============================================================
      // Fairy-Tale Enchanted Backlight Aura & Dynamic Shimmer Light
      // ============================================================
      const fairyOrbitLight = new THREE.PointLight(0xffcf8a, 0.48, 10);
      fairyOrbitLight.position.set(2.4, 2.8, -1.8);
      scene.add(fairyOrbitLight);

      const fairyWarmAccent = new THREE.PointLight(0xffe0b2, 0.30, 9);
      fairyWarmAccent.position.set(-2.5, 1.6, 2.2);
      scene.add(fairyWarmAccent);

      function createAuraHaloTexture() {
        const c = document.createElement('canvas');
        c.width = 512;
        c.height = 512;
        const ctx = c.getContext('2d');
        const g = ctx.createRadialGradient(256, 256, 10, 256, 256, 256);
        g.addColorStop(0.0, 'rgba(255, 200, 226, 0.42)');
        g.addColorStop(0.32, 'rgba(255, 165, 208, 0.20)');
        g.addColorStop(0.66, 'rgba(185, 130, 225, 0.07)');
        g.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 512, 512);
        const tex = new THREE.CanvasTexture(c);
        tex.encoding = THREE.sRGBEncoding;
        return tex;
      }

      const auraSpriteMat = new THREE.SpriteMaterial({
        map: createAuraHaloTexture(),
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const auraSprite = new THREE.Sprite(auraSpriteMat);
      auraSprite.position.set(0, 1.2, -2.6);
      auraSprite.scale.set(9.5, 9.5, 1);
      scene.add(auraSprite);

      // ============================================================
      // 112 World Languages "I Love You" — Strictly Non-Overlapping Choreography
      // ============================================================
      const LOVE_PHRASES = [
        { text: 'Я тебя люблю', lang: 'Русский' },
        { text: 'Men seni sevaman', lang: 'Узбекский' },
        { text: 'I love you', lang: 'Английский' },
        { text: "Je t'aime", lang: 'Французский' },
        { text: 'Ti amo', lang: 'Итальянский' },
        { text: 'Te amo', lang: 'Испанский' },
        { text: 'Ich liebe dich', lang: 'Немецкий' },
        { text: '사랑해', lang: 'Корейский' },
        { text: '愛してる', lang: 'Японский' },
        { text: '我爱你', lang: 'Китайский' },
        { text: 'أحبك', lang: 'Арабский' },
        { text: 'Seni seviyorum', lang: 'Турецкий' },
        { text: 'Мен сені сүйемін', lang: 'Казахский' },
        { text: 'Мен сени сүйөм', lang: 'Киргизский' },
        { text: 'Ман туро дӯст медорам', lang: 'Таджикский' },
        { text: 'Men seni söýýärin', lang: 'Туркменский' },
        { text: 'Mən səni sevirəm', lang: 'Азербайджанский' },
        { text: 'Я тебе кохаю', lang: 'Украинский' },
        { text: 'Я цябе кахаю', lang: 'Белорусский' },
        { text: 'მიყვარხარ', lang: 'Грузинский' },
        { text: 'Ես քեզ սիրում եմ', lang: 'Армянский' },
        { text: 'Мин сине яратам', lang: 'Татарский' },
        { text: 'Мин һине яратам', lang: 'Башкирский' },
        { text: 'Суна хьо еза', lang: 'Чеченский' },
        { text: 'Æз дæ уарзын', lang: 'Осетинский' },
        { text: 'Eu te amo', lang: 'Португальский' },
        { text: 'Ik hou van jou', lang: 'Нидерландский' },
        { text: 'Jag älskar dig', lang: 'Шведский' },
        { text: 'Jeg elsker deg', lang: 'Норвежский' },
        { text: 'Jeg elsker dig', lang: 'Датский' },
        { text: 'Rakastan sinua', lang: 'Финский' },
        { text: 'Ég elska þig', lang: 'Исландский' },
        { text: "Σ' αγαπώ", lang: 'Греческий' },
        { text: 'Kocham Cię', lang: 'Польский' },
        { text: 'Miluji tě', lang: 'Чешский' },
        { text: 'Ľúbim ťa', lang: 'Словацкий' },
        { text: 'Szeretlek', lang: 'Венгерский' },
        { text: 'Te iubesc', lang: 'Румынский' },
        { text: 'Обичам те', lang: 'Болгарский' },
        { text: 'Волим те', lang: 'Сербский' },
        { text: 'Volim te', lang: 'Хорватский' },
        { text: 'Ljubim te', lang: 'Словенский' },
        { text: 'Те сакам', lang: 'Македонский' },
        { text: 'Të dua', lang: 'Албанский' },
        { text: 'Ma armastan sind', lang: 'Эстонский' },
        { text: 'Es tevi mīlu', lang: 'Латышский' },
        { text: 'Aš tave myliu', lang: 'Литовский' },
        { text: 'Tá grá agam duit', lang: 'Ирландский' },
        { text: 'Tha gaol agam ort', lang: 'Шотландский гэльский' },
        { text: "Rwy'n dy garu di", lang: 'Валлийский' },
        { text: "T'estimo", lang: 'Каталанский' },
        { text: 'Maite zaitut', lang: 'Баскский' },
        { text: 'Quérote', lang: 'Галисийский' },
        { text: 'Ti tengu caru', lang: 'Корсиканский' },
        { text: 'Ech hunn dech gär', lang: 'Люксембургский' },
        { text: 'Inħobbok', lang: 'Мальтийский' },
        { text: 'Mi amas vin', lang: 'Эсперанто' },
        { text: 'Te amo', lang: 'Латинский' },
        { text: 'دوستت دارم', lang: 'Персидский' },
        { text: 'אני אוהב אותך', lang: 'Иврит' },
        { text: 'Ez te hez dikim', lang: 'Курдский' },
        { text: 'زه تا سره مینه لرم', lang: 'Пушту' },
        { text: 'مەن سىزنى سۆيىمەن', lang: 'Уйгурский' },
        { text: 'Hemlegh kem', lang: 'Берберский' },
        { text: 'मैं तुमसे प्यार करता हूँ', lang: 'Хинди' },
        { text: 'میں تم سے پیار کرتا ہوں', lang: 'Урду' },
        { text: 'আমি তোমায় ভালোবাসি', lang: 'Бенгальский' },
        { text: 'ਮੈਂ ਤੈਨੂੰ ਪਿਆਰ ਕਰਦਾ ਹਾਂ', lang: 'Панджаби' },
        { text: 'நான் உன்னை காதலிக்கிறேன்', lang: 'Тамильский' },
        { text: 'నేను నిన్ను ప్రేమిస్తున్నాను', lang: 'Телугу' },
        { text: 'मी तुझ्यावर प्रेम करतो', lang: 'Маратхи' },
        { text: 'હું તને પ્રેમ કરું છું', lang: 'Гуджарати' },
        { text: 'ನಾನು ನಿನ್ನನ್ನು ಪ್ರೀತಿಸುತ್ತೇನೆ', lang: 'Каннада' },
        { text: 'ഞാൻ നിന്നെ സ്നേഹിക്കുന്നു', lang: 'Малаялам' },
        { text: 'म तिमीलाई माया गर्छु', lang: 'Непальский' },
        { text: 'මම ඔයාට ආදරෙයි', lang: 'Сингальский' },
        { text: 'त्वयि स्निह्यामि', lang: 'Санскрит' },
        { text: '我愛你', lang: 'Кантонский' },
        { text: 'ฉันรักคุณ', lang: 'Тайский' },
        { text: 'Anh yêu em', lang: 'Вьетнамский' },
        { text: 'Aku cinta kamu', lang: 'Индонезийский' },
        { text: 'Saya cinta padamu', lang: 'Малайский' },
        { text: 'Mahal kita', lang: 'Филиппинский' },
        { text: 'ချစ်တယ်', lang: 'Бирманский' },
        { text: 'ខ្ញុំស្រឡាញ់អ្នក', lang: 'Кхмерский' },
        { text: 'ຂ້ອຍຮັກເຈົ້າ', lang: 'Лаосский' },
        { text: 'Би чамд хайртай', lang: 'Монгольский' },
        { text: 'ང་ཁྱེད་རང་ལ་དགའ་པོ་ཡོད།', lang: 'Тибетский' },
        { text: 'Aku tresna sampeyan', lang: 'Яванский' },
        { text: 'Abdi bogoh ka anjeun', lang: 'Сунданский' },
        { text: 'Gihigugma ko ikaw', lang: 'Себуанский' },
        { text: 'Nakupenda', lang: 'Суахили' },
        { text: 'እወድሃለሁ', lang: 'Амхарский' },
        { text: 'Ngiyakuthanda', lang: 'Зулу' },
        { text: 'Ndiyakuthanda', lang: 'Коса' },
        { text: 'Mo nifẹ rẹ', lang: 'Йоруба' },
        { text: 'A hụrụ m gị n’anya', lang: 'Игбо' },
        { text: 'Ina son ka', lang: 'Хауса' },
        { text: 'Waan ku jeclahay', lang: 'Сомалийский' },
        { text: 'Ek het jou lief', lang: 'Африкаанс' },
        { text: 'Tiako ianao', lang: 'Малагасийский' },
        { text: 'Ndinokuda', lang: 'Шона' },
        { text: 'Ndagukunda', lang: 'Киньяруанда' },
        { text: 'Ndimakukonda', lang: 'Чичева' },
        { text: 'N b’i fɛ', lang: 'Бамбара' },
        { text: 'Dama la nob', lang: 'Волоф' },
        { text: 'Aloha wau iā ʻoe', lang: 'Гавайский' },
        { text: 'Kei te aroha au ki a koe', lang: 'Маори' },
        { text: 'Ou te alofa ia te oe', lang: 'Самоанский' },
        { text: 'Ua here vau ia oe', lang: 'Таитянский' },
        { text: 'Kuyayki', lang: 'Кечуа' },
        { text: 'Rohayhu', lang: 'Гуарани' },
        { text: 'Nimitztlazohtla', lang: 'Науатль' },
        { text: 'Mwen renmen ou', lang: 'Гаитянский креольский' },
        { text: 'Mi stima bo', lang: 'Папьяменто' },
        { text: 'Asavakkit', lang: 'Гренландский' }
      ];

      function drawCalligraphyToCanvas(canvas, phraseObj) {
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const text = phraseObj.text;
        const fontSize = text.length > 18 ? 30 : (text.length > 12 ? 36 : 42);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = 'italic 500 ' + fontSize + 'px "Cormorant Garamond", Georgia, serif';

        // Soft champagne-rose fairy glow (pure calligraphy, no language caption)
        ctx.shadowColor = 'rgba(255, 172, 214, 0.92)';
        ctx.shadowBlur = 22;
        ctx.fillStyle = 'rgba(255, 238, 246, 0.96)';
        ctx.fillText(text, canvas.width * 0.5, canvas.height * 0.5);

        ctx.shadowColor = 'rgba(255, 234, 200, 0.85)';
        ctx.shadowBlur = 6;
        ctx.fillStyle = '#fffbfd';
        ctx.fillText(text, canvas.width * 0.5, canvas.height * 0.5);
      }

      // 6 Strictly Non-Overlapping Sanctuary Zones placed outside the bouquet silhouette!
      const SANCTUARY_ZONES = [
        { x: -3.85, yBase: 1.85, z: -0.9,  phaseOffset: 0.00 }, // Upper-left
        { x:  3.85, yBase: 1.65, z: -0.8,  phaseOffset: 0.17 }, // Upper-right
        { x: -4.25, yBase: -0.15, z: 0.3,  phaseOffset: 0.34 }, // Mid-left
        { x:  4.25, yBase: -0.35, z: 0.4,  phaseOffset: 0.51 }, // Mid-right
        { x: -3.15, yBase: -1.65, z: -1.2, phaseOffset: 0.68 }, // Lower-left
        { x:  3.15, yBase: -1.55, z: -1.1, phaseOffset: 0.85 }  // Lower-right
      ];

      const loveSpritesGroup = new THREE.Group();
      scene.add(loveSpritesGroup);
      const loveSlots = [];
      let nextSlotLangCursor = 1;

      SANCTUARY_ZONES.forEach((zone, idx) => {
        const canvas = document.createElement('canvas');
        canvas.width = 640;
        canvas.height = 160;
        const phraseObj = LOVE_PHRASES[nextSlotLangCursor % LOVE_PHRASES.length];
        nextSlotLangCursor++;
        drawCalligraphyToCanvas(canvas, phraseObj);

        const tex = new THREE.CanvasTexture(canvas);
        tex.encoding = THREE.sRGBEncoding;
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;

        const mat = new THREE.SpriteMaterial({
          map: tex,
          transparent: true,
          opacity: 0.0,
          depthWrite: false,
          blending: THREE.AdditiveBlending
        });

        const sprite = new THREE.Sprite(mat);
        sprite.scale.set(2.9, 0.725, 1);
        sprite.position.set(zone.x, zone.yBase, zone.z);
        loveSpritesGroup.add(sprite);

        loveSlots.push({
          sprite,
          mat,
          canvas,
          tex,
          zone,
          life: zone.phaseOffset,
          duration: 7.2 + (idx % 3) * 0.6
        });
      });

      // Twinkling golden-rose fairy-tale stardust fireflies
      function createStarSparkleTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 128;
        canvas.height = 128;
        const ctx = canvas.getContext('2d');
        const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
        g.addColorStop(0.0, 'rgba(255, 252, 240, 1.0)');
        g.addColorStop(0.18, 'rgba(255, 218, 234, 0.88)');
        g.addColorStop(0.48, 'rgba(255, 175, 212, 0.24)');
        g.addColorStop(1.0, 'rgba(255, 175, 212, 0.0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 128, 128);

        ctx.fillStyle = 'rgba(255, 252, 244, 0.94)';
        ctx.beginPath();
        ctx.ellipse(64, 64, 48, 2.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(64, 64, 2.5, 48, 0, 0, Math.PI * 2);
        ctx.fill();

        const tex = new THREE.CanvasTexture(canvas);
        tex.encoding = THREE.sRGBEncoding;
        return tex;
      }

      const fireflyCount = 135;
      const fireflyPos = new Float32Array(fireflyCount * 3);
      const fireflyMeta = [];
      for (let i = 0; i < fireflyCount; i++) {
        const r = randRange(2.3, 6.5);
        const a = randRange(0, Math.PI * 2);
        const y = randRange(-2.9, 4.3);
        fireflyPos[i * 3] = Math.cos(a) * r;
        fireflyPos[i * 3 + 1] = y;
        fireflyPos[i * 3 + 2] = Math.sin(a) * r;
        fireflyMeta.push({
          r, a, y,
          speedY: randRange(0.05, 0.16),
          speedA: randRange(0.04, 0.12) * (rand() > 0.5 ? 1 : -1),
          phase: randRange(0, Math.PI * 2)
        });
      }
      const fireflyGeom = new THREE.BufferGeometry();
      fireflyGeom.setAttribute('position', new THREE.BufferAttribute(fireflyPos, 3));
      const fireflyMat = new THREE.PointsMaterial({
        size: 0.36,
        map: createStarSparkleTexture(),
        transparent: true,
        opacity: 0.88,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const fireflies = new THREE.Points(fireflyGeom, fireflyMat);
      scene.add(fireflies);

      // Hero calligraphy showcase cycling cleanly through all 112 world languages
      const loveBanner = document.getElementById('love-banner');
      const lovePhraseEl = document.getElementById('love-phrase');
      let loveIdx = 0;
      let loveEnabled = true;

      function updateHeroBanner(idx) {
        lovePhraseEl.textContent = LOVE_PHRASES[idx].text;
      }
      updateHeroBanner(0);

      setInterval(() => {
        if (!loveEnabled) return;
        lovePhraseEl.classList.add('fading');
        setTimeout(() => {
          loveIdx = (loveIdx + 1) % LOVE_PHRASES.length;
          updateHeroBanner(loveIdx);
          lovePhraseEl.classList.remove('fading');
        }, 780);
      }, 3600);

      // ============================================================
      // Smooth Interactive Orbit & Macro Zoom Controller
      // ============================================================
      const orbit = {
        theta: 0.08,
        phi: 1.05,
        radius: 10.5,
        targetTheta: 0.08,
        targetPhi: 1.05,
        targetRadius: 10.5,
        autoRotate: true,
        isDragging: false,
        lastX: 0,
        lastY: 0,
        pinchDist: 0
      };

      function updateCameraFromOrbit() {
        orbit.theta += (orbit.targetTheta - orbit.theta) * 0.08;
        orbit.phi += (orbit.targetPhi - orbit.phi) * 0.08;
        orbit.radius += (orbit.targetRadius - orbit.radius) * 0.1;

        const sinPhi = Math.sin(orbit.phi);
        camera.position.set(
          orbit.radius * sinPhi * Math.sin(orbit.theta),
          orbit.radius * Math.cos(orbit.phi) + 0.35,
          orbit.radius * sinPhi * Math.cos(orbit.theta)
        );
        camera.lookAt(0, 0.25, 0);
      }

      container.addEventListener('pointerdown', (e) => {
        orbit.isDragging = true;
        orbit.lastX = e.clientX;
        orbit.lastY = e.clientY;
        container.setPointerCapture(e.pointerId);
      });

      container.addEventListener('pointermove', (e) => {
        if (!orbit.isDragging) return;
        const dx = e.clientX - orbit.lastX;
        const dy = e.clientY - orbit.lastY;
        orbit.lastX = e.clientX;
        orbit.lastY = e.clientY;
        orbit.targetTheta -= dx * 0.0075;
        orbit.targetPhi = Math.max(0.35, Math.min(2.05, orbit.targetPhi - dy * 0.0065));
      });

      container.addEventListener('pointerup', () => { orbit.isDragging = false; });
      container.addEventListener('pointercancel', () => { orbit.isDragging = false; });

      container.addEventListener('wheel', (e) => {
        e.preventDefault();
        orbit.targetRadius = Math.max(3.8, Math.min(15.5, orbit.targetRadius + e.deltaY * 0.0055));
      }, { passive: false });

      container.addEventListener('touchstart', (e) => {
        if (e.touches.length === 2) {
          orbit.pinchDist = Math.hypot(
            e.touches[0].clientX - e.touches[1].clientX,
            e.touches[0].clientY - e.touches[1].clientY
          );
        }
      }, { passive: true });

      container.addEventListener('touchmove', (e) => {
        if (e.touches.length === 2 && orbit.pinchDist > 0) {
          const dist = Math.hypot(
            e.touches[0].clientX - e.touches[1].clientX,
            e.touches[0].clientY - e.touches[1].clientY
          );
          orbit.targetRadius = Math.max(3.8, Math.min(15.5, orbit.targetRadius - (dist - orbit.pinchDist) * 0.02));
          orbit.pinchDist = dist;
        }
      }, { passive: true });

      // ============================================================
      // Bloom Animation & Interactive Controls
      // ============================================================
      const state = {
        bloomProgress: 1.0,
        autoBlooming: false,
        targetBloom: 1.0,
        lightIndex: 0,
        uiVisible: true
      };

      const windEuler = new THREE.Euler();
      const windQuat = new THREE.Quaternion();
      function applyBloomState(progress, time) {
        const wrapT = smoothstep(0.0, 0.28, progress);
        wrapGroup.scale.set(0.78 + 0.22 * wrapT, 0.65 + 0.35 * wrapT, 0.78 + 0.22 * wrapT);
        wrapGroup.position.y = (1 - wrapT) * -0.45;

        const stemT = smoothstep(0.04, 0.42, progress);
        stemsGroup.scale.set(0.78 + 0.22 * stemT, 0.55 + 0.45 * stemT, 0.78 + 0.22 * stemT);

        tulipsData.forEach((t) => {
          const localOpen = smoothstep(0.12 + t.bloomDelay, 0.98, progress);
          const headScale = t.baseScale * (0.62 + 0.38 * smoothstep(0.08, 0.45, progress));
          t.headGroup.scale.setScalar(headScale);

          const gust = 0.55 + 0.45 * Math.sin(time * 0.37) * Math.sin(time * 0.91 + 1.3);
          windEuler.set(
            Math.sin(time * t.swaySpeed * 1.4 + t.swayPhase) * 0.045 * gust, 0,
            Math.cos(time * t.swaySpeed * 1.1 + t.basePos.x) * 0.055 * gust);
          t.headGroup.quaternion.copy(t.baseQuat).multiply(windQuat.setFromEuler(windEuler));
          const swayX = Math.sin(time * t.swaySpeed + t.swayPhase) * 0.016;
          const swayZ = Math.cos(time * t.swaySpeed * 0.85 + t.swayPhase) * 0.014;
          t.headGroup.position.set(t.basePos.x + swayX, t.basePos.y, t.basePos.z + swayZ);

          t.petals.forEach((p) => {
            const targetAngle = p.closedAngle + (p.openAngle - p.closedAngle) * localOpen;
            const microBreath = Math.sin(time * 0.95 + t.swayPhase) * 0.008 * localOpen;
            p.hinge.rotation.x = targetAngle + microBreath;
          });
        });

        leavesData.forEach((l) => {
          l.pivot.rotation.x = l.baseRotX + Math.sin(time * 0.85 + l.phase) * 0.015;
        });
      }

      // ============================================================
      // Background Music Autoplay + Real-Time Synchronized Song Lyrics
      // ============================================================
      const bgMusic = document.getElementById('bg-music');
      const musicPill = document.getElementById('music-pill');
      const musicLabel = document.getElementById('music-label');
      const subtitleStage = document.getElementById('subtitle-stage');
      const subtitleEl = document.getElementById('subtitle-line');
      const subtitleTransEl = document.getElementById('subtitle-trans');
      bgMusic.volume = 0.72;

      // Exact timestamped lyrics synchronized to the audio track ("Snowman")
      const SONG_LYRICS = [
        { start: 0.0,   end: 6.9,   en: '♪  ·  ♪', ru: '', instrumental: true },
        { start: 6.9,   end: 11.2,  en: "Don't cry, snowman, not in front of me", ru: 'Не плачь, снеговик, только не при мне' },
        { start: 11.2,  end: 15.8,  en: "Who'll catch your tears if you can't catch me, darling?", ru: 'Кто поймает твои слёзы, если ты не поймаешь меня, милый?' },
        { start: 15.8,  end: 20.5,  en: "If you can't catch me, darling", ru: 'Если ты не поймаешь меня, милый' },
        { start: 20.5,  end: 24.8,  en: "Don't cry, snowman, don't leave me this way", ru: 'Не плачь, снеговик, не оставляй меня так' },
        { start: 24.8,  end: 29.6,  en: "A puddle of water can't hold me close, baby", ru: 'Лужица воды не сможет обнять меня крепко, родной' },
        { start: 29.6,  end: 34.6,  en: "Can't hold me close, baby", ru: 'Не сможет обнять меня крепко, родной' },
        { start: 34.6,  end: 38.6,  en: "I want you to know that I'm never leaving", ru: 'Я хочу, чтобы ты знал — я никогда не уйду' },
        { start: 38.6,  end: 42.4,  en: "'Cause I'm Mrs. Snow, 'til death we'll be freezing", ru: 'Ведь я миссис Снег, мы будем вместе в стуже до самого конца' },
        { start: 42.4,  end: 46.0,  en: 'Yeah, you are my home, my home for all seasons', ru: 'Да, ты — мой дом, мой дом на все времена года' },
        { start: 46.0,  end: 49.2,  en: "So come on, let's go", ru: 'Так давай же, пойдём' },
        { start: 49.2,  end: 52.6,  en: "Let's go below zero and hide from the sun", ru: 'Уйдём за ноль градусов и спрячемся от солнца' },
        { start: 52.6,  end: 56.2,  en: "I'll love you forever where we'll have some fun", ru: 'Я буду любить тебя вечно там, где мы будем счастливы' },
        { start: 56.2,  end: 59.8,  en: "Yes, let's hit the North Pole and live happily", ru: 'Да, отправимся на Северный полюс и заживём счастливо' },
        { start: 59.8,  end: 63.1,  en: "Please don't cry no tears now, it's Christmas, baby", ru: 'Пожалуйста, не роняй слёз, сейчас Рождество, родной' },
        { start: 63.1,  end: 69.0,  en: 'My snowman and me', ru: 'Мой снеговик и я' },
        { start: 69.0,  end: 75.3,  en: 'My snowman and me', ru: 'Мой снеговик и я' },
        { start: 75.3,  end: 78.6,  en: 'Baby', ru: 'Родной' },
        { start: 78.6,  end: 82.5,  en: '♪  ·  ♪', ru: '', instrumental: true },
        { start: 82.5,  end: 86.8,  en: "Don't cry, snowman, don't you fear the sun", ru: 'Не плачь, снеговик, не бойся солнца' },
        { start: 86.8,  end: 91.4,  en: "Who'll carry me without legs to run, honey?", ru: 'Кто понесёт меня без ног, чтобы бежать, милый?' },
        { start: 91.4,  end: 96.0,  en: 'Without legs to run, honey', ru: 'Без ног, чтобы бежать, милый' },
        { start: 96.0,  end: 100.4, en: "Don't cry, snowman, don't you shed a tear", ru: 'Не плачь, снеговик, не проливай ни слезинки' },
        { start: 100.4, end: 105.0, en: "Who'll hear my secrets if you don't have ears, baby?", ru: 'Кто услышит мои секреты, если у тебя нет ушей, родной?' },
        { start: 105.0, end: 110.1, en: "If you don't have ears, baby", ru: 'Если у тебя нет ушей, родной' },
        { start: 110.1, end: 114.0, en: "I want you to know that I'm never leaving", ru: 'Я хочу, чтобы ты знал — я никогда не уйду' },
        { start: 114.0, end: 117.8, en: "'Cause I'm Mrs. Snow, 'til death we'll be freezing", ru: 'Ведь я миссис Снег, мы будем вместе в стуже до самого конца' },
        { start: 117.8, end: 121.4, en: 'Yeah, you are my home, my home for all seasons', ru: 'Да, ты — мой дом, мой дом на все времена года' },
        { start: 121.4, end: 124.6, en: "So come on, let's go", ru: 'Так давай же, пойдём' },
        { start: 124.6, end: 128.0, en: "Let's go below zero and hide from the sun", ru: 'Уйдём за ноль градусов и спрячемся от солнца' },
        { start: 128.0, end: 131.6, en: "I'll love you forever where we'll have some fun", ru: 'Я буду любить тебя вечно там, где мы будем счастливы' },
        { start: 131.6, end: 135.2, en: "Yes, let's hit the North Pole and live happily", ru: 'Да, отправимся на Северный полюс и заживём счастливо' },
        { start: 135.2, end: 138.5, en: "Please don't cry no tears now, it's Christmas, baby", ru: 'Пожалуйста, не роняй слёз, сейчас Рождество, родной' },
        { start: 138.5, end: 144.5, en: 'My snowman and me', ru: 'Мой снеговик и я' },
        { start: 144.5, end: 150.7, en: 'My snowman and me', ru: 'Мой снеговик и я' },
        { start: 150.7, end: 154.6, en: 'Baby', ru: 'Родной' },
        { start: 154.6, end: 170.0, en: '♪  ·  ♪', ru: '', instrumental: true }
      ];

      let activeLyricIdx = -1;
      let lyricSwapTimer = null;

      function applyLyricCue(cue) {
        if (lyricSwapTimer) {
          clearTimeout(lyricSwapTimer);
          lyricSwapTimer = null;
        }
        subtitleEl.classList.add('fading');
        subtitleTransEl.classList.add('fading');
        lyricSwapTimer = setTimeout(() => {
          subtitleEl.textContent = cue.en;
          subtitleEl.classList.toggle('instrumental', Boolean(cue.instrumental));
          subtitleTransEl.textContent = cue.ru || '';
          subtitleEl.classList.remove('fading');
          subtitleTransEl.classList.remove('fading');
          lyricSwapTimer = null;
        }, 280);
      }

      function syncLyricSubtitle() {
        const hasStarted = !bgMusic.paused || bgMusic.currentTime > 0.05;
        subtitleStage.classList.toggle('idle', !hasStarted);
        if (!hasStarted) return;

        const t = bgMusic.currentTime;
        let idx = SONG_LYRICS.length - 1;
        for (let i = 0; i < SONG_LYRICS.length; i++) {
          if (t >= SONG_LYRICS[i].start && t < SONG_LYRICS[i].end) {
            idx = i;
            break;
          }
        }
        if (idx !== activeLyricIdx) {
          activeLyricIdx = idx;
          applyLyricCue(SONG_LYRICS[idx]);
        }
      }

      bgMusic.addEventListener('play', syncLyricSubtitle);
      bgMusic.addEventListener('timeupdate', syncLyricSubtitle);
      bgMusic.addEventListener('seeked', syncLyricSubtitle);

      function updateMusicUI(isPlaying) {
        musicPill.classList.toggle('playing', isPlaying);
        musicLabel.textContent = isPlaying ? '♪' : 'Включить музыку';
        syncLyricSubtitle();
      }

      function tryPlayMusic() {
        const playPromise = bgMusic.play();
        if (playPromise && typeof playPromise.then === 'function') {
          playPromise.then(() => {
            updateMusicUI(true);
          }).catch(() => {
            updateMusicUI(false);
          });
        }
      }

      // Attempt immediate playback on open
      tryPlayMusic();

      // Seamless unlock on first user interaction if browser paused autoplay
      function unlockOnFirstGesture() {
        if (bgMusic.paused) {
          tryPlayMusic();
        }
        window.removeEventListener('pointerdown', unlockOnFirstGesture);
        window.removeEventListener('keydown', unlockOnFirstGesture);
      }
      window.addEventListener('pointerdown', unlockOnFirstGesture);
      window.addEventListener('keydown', unlockOnFirstGesture);

      musicPill.addEventListener('click', (e) => {
        e.stopPropagation();
        if (bgMusic.paused) {
          tryPlayMusic();
        } else {
          bgMusic.pause();
          updateMusicUI(false);
        }
      });

      function handleResize() {
        const w = window.innerWidth;
        const h = window.innerHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        sceneRT.setSize(Math.floor(w * dpr), Math.floor(h * dpr));
        bloomRT1.setSize(Math.max(256, Math.floor(w * 0.4)), Math.max(256, Math.floor(h * 0.4)));
        bloomRT2.setSize(Math.max(256, Math.floor(w * 0.4)), Math.max(256, Math.floor(h * 0.4)));
        if (w < 540 && orbit.targetRadius < 12.0) {
          orbit.targetRadius = 12.4;
        }
      }
      window.addEventListener('resize', handleResize);
      handleResize();

      // ============ Cinematic entrance ============
      const clamp01 = (x) => Math.max(0, Math.min(1, x));
      const easeOut = (x) => 1 - Math.pow(1 - x, 3);
      const easeBack = (x) => 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2);
      const easeElastic = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : Math.pow(2, -9 * x) * Math.sin((x * 10 - 0.75) * 2.094) + 1);
      let introT = 0, burstDone = false;
      const scaled = [], drawn = [];
      const grow = (o, start, dur, ease) => scaled.push({ o, start, dur, ease, base: o.scale.clone(), y: o.position.y, ry: o.rotation.y });
      const draw = (g, start, dur) => drawn.push({ g, start, dur, n: g.index.count });

      const sheets = wrapGroup.children.filter((m) => m.isMesh);
      sheets.forEach((m) => {
        const turn = ((m.rotation.y + 7) % 6.283) / 6.283;
        grow(m, 0.3 + turn * 1.3, 1.6, easeBack);
        scaled[scaled.length - 1].unfold = true;
      });
      let leafN = 0;
      stemsGroup.children.forEach((o) => {
        if (o.isInstancedMesh) grow(o, 3.3, 1.6, easeBack);
        else if (o.isMesh && o.geometry.type === 'TubeGeometry') draw(o.geometry, 1.4 + (leafN++ % 20) * 0.05, 1.4);
        else if (o.isMesh || o.children[0].type === 'Mesh' && o.children[0].geometry.type !== 'TubeGeometry') grow(o, 1.7 + (leafN++ % 40) * 0.035, 1.1, easeBack);
      });
      tulipsData.forEach((t, i) => {
        t.introStart = 2.1 + (i / tulipsData.length) * 2.3;
        draw(t.headGroup.parent.children[0].geometry, t.introStart - 0.9, 1.0);
      });
      const bowBase = bowGroup.scale.clone();
      ribbonGroup.children.forEach((o) => {
        if (!o.isMesh) return;
        const twine = o.geometry.type === 'TubeGeometry';
        draw(o.geometry, twine ? 5.9 : 5.0, twine ? 1.2 : 1.0);
      });

      // Golden sparkle burst when the bow is tied
      const SPARKS = 240;
      const sparkPos = new Float32Array(SPARKS * 3), sparkVel = [];
      for (let i = 0; i < SPARKS; i++) {
        const v = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.35, Math.random() - 0.5).normalize();
        sparkVel.push(v.multiplyScalar(0.8 + Math.random() * 2.6));
      }
      const sparkGeo = new THREE.BufferGeometry();
      sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
      const sparkMat = new THREE.PointsMaterial({ map: createStarSparkleTexture(), color: 0xffe2b0, size: 0.17, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
      const sparks = new THREE.Points(sparkGeo, sparkMat);
      sparks.frustumCulled = false;
      sparks.visible = false;
      scene.add(sparks);

      const veil = document.createElement('div');
      veil.style.cssText = 'position:fixed;inset:0;background:#07040a;pointer-events:none;z-index:5';
      document.body.appendChild(veil);
      const again = document.createElement('button');
      again.type = 'button';
      again.textContent = '✿ Показать снова';
      again.style.cssText = 'position:fixed;top:calc(14px + env(safe-area-inset-top,0px));left:14px;z-index:11;padding:8px 14px;border-radius:999px;border:1px solid rgba(255,225,235,.25);background:rgba(20,12,18,.55);color:#fff0f5;font:13px sans-serif;cursor:pointer';
      again.addEventListener('click', () => { introT = 0; burstDone = false; });
      document.body.appendChild(again);

      function playIntro(dt) {
        introT += dt;
        const T = introT;
        veil.style.opacity = String(1 - clamp01(T / 1.4));
        scaled.forEach((a) => {
          const x = clamp01((T - a.start) / a.dur), k = a.ease(x);
          a.o.visible = x > 0;
          a.o.scale.copy(a.base).multiplyScalar(Math.max(0.001, k));
          if (a.unfold) {
            a.o.rotation.y = a.ry - (1 - easeOut(x)) * 1.4;
            a.o.position.y = a.y - (1 - easeOut(x)) * 1.2;
          }
        });
        drawn.forEach((d) => d.g.setDrawRange(0, Math.floor(d.n * easeOut(clamp01((T - d.start) / d.dur)) / 3) * 3));
        tulipsData.forEach((t) => {
          const x = clamp01((T - t.introStart) / 1.2);
          const open = easeOut(clamp01((T - t.introStart - 0.6) / 2.2));
          t.headGroup.visible = x > 0;
          t.headGroup.scale.multiplyScalar(Math.max(0.001, easeBack(x)));
          t.petals.forEach((p) => { p.hinge.rotation.x = p.closedAngle + (p.hinge.rotation.x - p.closedAngle) * open; });
        });
        const b = clamp01((T - 6.4) / 1.6);
        bowGroup.visible = b > 0;
        bowGroup.scale.copy(bowBase).multiplyScalar(Math.max(0.001, easeElastic(b)));

        const age = T - 6.7;
        sparks.visible = age > 0 && age < 2.8;
        if (sparks.visible) {
          for (let i = 0; i < SPARKS; i++) {
            const k = (1 - Math.exp(-age * 1.8)) * 1.1;
            sparkPos[i * 3] = sparkVel[i].x * k;
            sparkPos[i * 3 + 1] = -0.9 + sparkVel[i].y * k - 0.12 * age * age;
            sparkPos[i * 3 + 2] = 0.6 + sparkVel[i].z * k;
          }
          sparkGeo.attributes.position.needsUpdate = true;
          sparkMat.opacity = 1 - age / 2.8;
        }

        // Sweeping camera fly-in
        if (T < 7.5) {
          const rest = 1 - easeOut(clamp01(T / 7.5));
          orbit.radius = orbit.targetRadius + 6.5 * rest;
          if (!orbit.isDragging) orbit.theta = orbit.targetTheta - 1.8 * rest;
        }
      }

      const clock = new THREE.Clock();

      function animate() {
        requestAnimationFrame(animate);
        const dt = Math.min(clock.getDelta(), 0.05);
        const elapsed = clock.getElapsedTime();
        syncLyricSubtitle();



        if (orbit.autoRotate && !orbit.isDragging) {
          orbit.targetTheta += dt * 0.18;
        }

        bouquetRoot.position.y = 0.22 + Math.sin(elapsed * 0.8) * 0.035;
        bowTailMeshes.forEach((bt) => {
          bt.mesh.rotation.z = Math.sin(elapsed * 1.15 + bt.side) * 0.032;
          bt.mesh.rotation.x = Math.cos(elapsed * 0.95 + bt.side) * 0.025;
        });
        applyBloomState(state.bloomProgress, elapsed);

        floatingPetals.forEach((fp) => {
          fp.y += fp.speedY * dt;
          fp.angle += fp.speedA * dt;
          if (fp.y > 4.0) fp.y = -2.4;
          const swayR = fp.radius + Math.sin(elapsed * 0.75 + fp.wobble) * 0.22;
          fp.mesh.position.set(Math.cos(fp.angle) * swayR, fp.y, Math.sin(fp.angle) * swayR);
          fp.mesh.rotation.x += fp.rotSpeed.x * dt;
          fp.mesh.rotation.y += fp.rotSpeed.y * dt;
          fp.mesh.rotation.z += fp.rotSpeed.z * dt;
        });

        // Dynamic enchanted fairy lights gliding smoothly around the bouquet
        fairyOrbitLight.position.set(
          Math.cos(elapsed * 0.45) * 3.2,
          2.6 + Math.sin(elapsed * 0.65) * 0.5,
          Math.sin(elapsed * 0.45) * 3.2
        );
        fairyOrbitLight.intensity = 0.38 + 0.12 * Math.sin(elapsed * 1.4);
        auraSpriteMat.opacity = 0.34 + 0.08 * Math.sin(elapsed * 0.9);
        const auraScale = 9.4 + Math.sin(elapsed * 0.7) * 0.45;
        auraSprite.scale.set(auraScale, auraScale, 1);

        // Strictly non-overlapping sanctuary slots: fade in -> gentle rise -> shimmer -> fade out -> next unseen language
        if (loveEnabled) {
          loveSlots.forEach((slot) => {
            slot.life += dt / slot.duration;
            if (slot.life >= 1.0) {
              slot.life -= 1.0;
              const nextPhrase = LOVE_PHRASES[nextSlotLangCursor % LOVE_PHRASES.length];
              nextSlotLangCursor++;
              drawCalligraphyToCanvas(slot.canvas, nextPhrase);
              slot.tex.needsUpdate = true;
            }
            const t = slot.life;
            const fadeIn = smoothstep(0.0, 0.22, t);
            const fadeOut = 1.0 - smoothstep(0.76, 1.0, t);
            const shimmer = 0.86 + 0.14 * Math.sin(elapsed * 1.6 + slot.zone.phaseOffset * 12.0);
            slot.mat.opacity = 0.76 * fadeIn * fadeOut * shimmer;

            const riseY = (t - 0.5) * 0.72;
            const swayX = Math.sin(elapsed * 0.5 + slot.zone.phaseOffset * 10.0) * 0.16;
            slot.sprite.position.set(
              slot.zone.x + swayX,
              slot.zone.yBase + riseY,
              slot.zone.z
            );
          });
        }

        // Twinkling golden-rose fairy stardust fireflies
        const fArr = fireflyGeom.attributes.position.array;
        for (let i = 0; i < fireflyCount; i++) {
          const m = fireflyMeta[i];
          m.y += m.speedY * dt;
          m.a += m.speedA * dt;
          if (m.y > 4.4) m.y = -2.9;
          const rWobble = m.r + Math.sin(elapsed * 0.85 + m.phase) * 0.28;
          fArr[i * 3] = Math.cos(m.a) * rWobble;
          fArr[i * 3 + 1] = m.y;
          fArr[i * 3 + 2] = Math.sin(m.a) * rWobble;
        }
        fireflyGeom.attributes.position.needsUpdate = true;
        fireflyMat.opacity = 0.74 + 0.22 * Math.sin(elapsed * 1.7);

        playIntro(dt);
        updateCameraFromOrbit();
        renderWithPost(elapsed);
      }

      animate();
    })();
