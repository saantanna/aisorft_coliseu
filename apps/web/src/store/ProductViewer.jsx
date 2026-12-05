import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RotateCcw, ShoppingCart, X, Move3d } from 'lucide-react';
import './product-viewer.css';

function ImageViewer({ product }) {
  const [rotation, setRotation] = useState(-8);
  const [tilt, setTilt] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [frameIndex, setFrameIndex] = useState(0);
  const drag = useRef(null);
  const pointers = useRef(new Map());
  const pinch = useRef(null);
  const frames = product.images360?.length ? product.images360 : [product.viewerImage || product.image];

  function startDrag(event) {
    event.currentTarget.setPointerCapture(event.pointerId);
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.current.size === 2) {
      const [first, second] = [...pointers.current.values()];
      pinch.current = {
        distance: Math.hypot(first.x - second.x, first.y - second.y),
        zoom
      };
      drag.current = null;
      return;
    }
    drag.current = { x: event.clientX, y: event.clientY, rotation, tilt, frameIndex };
  }

  function moveDrag(event) {
    if (!pointers.current.has(event.pointerId)) return;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pinch.current && pointers.current.size === 2) {
      const [first, second] = [...pointers.current.values()];
      const distance = Math.hypot(first.x - second.x, first.y - second.y);
      setZoom(Math.max(0.75, Math.min(1.8, pinch.current.zoom * distance / pinch.current.distance)));
      return;
    }
    if (!drag.current) return;
    const dx = event.clientX - drag.current.x;
    const dy = event.clientY - drag.current.y;
    if (product.images360?.length) {
      const frameOffset = Math.round(dx / 24);
      const nextFrame = (drag.current.frameIndex - frameOffset) % frames.length;
      setFrameIndex((nextFrame + frames.length) % frames.length);
    } else {
      setRotation(Math.max(-45, Math.min(45, drag.current.rotation + dx * 0.3)));
    }
    setTilt(Math.max(-14, Math.min(14, drag.current.tilt - dy * 0.12)));
  }

  function endDrag(event) {
    pointers.current.delete(event.pointerId);
    drag.current = null;
    pinch.current = null;
  }

  function reset() {
    setRotation(-8);
    setTilt(0);
    setZoom(1);
    setFrameIndex(0);
  }

  function handleWheel(event) {
    event.preventDefault();
    setZoom((current) => Math.max(0.75, Math.min(1.8, current - event.deltaY * 0.001)));
  }

  return (
    <div
      className="product-viewer-fallback"
      onPointerDown={startDrag}
      onPointerMove={moveDrag}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onWheel={handleWheel}
      onDoubleClick={reset}
    >
      {frames[0] ? (
        <div className="product-viewer-weapon-entry">
          <img
            src={frames[frameIndex]}
            alt={product.name}
            draggable="false"
            style={{
              transform: `perspective(900px) rotateY(${rotation}deg) rotateX(${tilt}deg) scale(${zoom})`
            }}
          />
        </div>
      ) : (
        <div className="product-viewer-empty">IMAGEM INDISPONÍVEL</div>
      )}
      <button
        type="button"
        className="product-viewer-reset-fallback"
        onPointerDown={(event) => event.stopPropagation()}
        onClick={reset}
        aria-label="Restaurar posição inicial"
      >
        <RotateCcw size={16} />
      </button>
    </div>
  );
}

export default function ProductViewer({ product, onClose, onAddToCart }) {
  const mountRef = useRef(null);
  const controlsRef = useRef(null);
  const cameraRef = useRef(null);
  const [loading, setLoading] = useState(Boolean(product.modelUrl));
  const [error, setError] = useState('');
  const [hasModel, setHasModel] = useState(Boolean(product.modelUrl));

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  useEffect(() => {
    if (!product.modelUrl || !mountRef.current) return undefined;

    const mount = mountRef.current;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x08090a);
    scene.fog = new THREE.Fog(0x08090a, 7, 14);

    const camera = new THREE.PerspectiveCamera(35, mount.clientWidth / mount.clientHeight, 0.1, 100);
    camera.position.set(4.8, 2.5, 5.8);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mount.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xcdd8e8, 0x151719, 1.45));
    const keyLight = new THREE.DirectionalLight(0xffffff, 3.2);
    keyLight.position.set(5, 8, 6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    scene.add(keyLight);
    const redLight = new THREE.PointLight(0xc42a34, 18, 12);
    redLight.position.set(-4, 1.5, 2);
    scene.add(redLight);

    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(4.5, 64),
      new THREE.MeshStandardMaterial({ color: 0x111315, roughness: 0.42, metalness: 0.25 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.55;
    floor.receiveShadow = true;
    scene.add(floor);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.055;
    controls.enablePan = false;
    controls.minDistance = 3.2;
    controls.maxDistance = 10;
    controls.minPolarAngle = Math.PI * 0.23;
    controls.maxPolarAngle = Math.PI * 0.72;
    controls.target.set(0, 0, 0);
    controlsRef.current = controls;

    let model;
    let cancelled = false;
    const loader = new GLTFLoader();
    loader.load(
      product.modelUrl,
      (gltf) => {
        if (cancelled) return;
        model = gltf.scene;
        model.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });

        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        const maxDimension = Math.max(size.x, size.y, size.z);
        if (maxDimension > 0) model.scale.multiplyScalar(4 / maxDimension);
        model.position.sub(center.multiplyScalar(4 / maxDimension));
        scene.add(model);
        setLoading(false);
        setHasModel(true);
      },
      undefined,
      () => {
        if (cancelled) return;
        setLoading(false);
        setError('Não foi possível carregar o modelo 3D.');
        setHasModel(false);
      }
    );

    let frameId;
    function animate() {
      frameId = window.requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    }
    animate();

    function resize() {
      if (!mount.clientWidth || !mount.clientHeight) return;
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    }
    window.addEventListener('resize', resize);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
      controls.dispose();
      renderer.dispose();
      if (model) scene.remove(model);
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
      controlsRef.current = null;
      cameraRef.current = null;
    };
  }, [product.modelUrl]);

  function resetView() {
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(4.8, 2.5, 5.8);
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
  }

  return (
    <div className="product-viewer" role="dialog" aria-modal="true" aria-label={`Visualização de ${product.name}`}>
      <header className="product-viewer-header">
        <div className="product-viewer-brand">
          <span>COLISEU</span>
          <small>VISUALIZAÇÃO EXCLUSIVA</small>
        </div>
        <button type="button" className="product-viewer-close" onClick={onClose}>
          <X size={18} /> FECHAR
        </button>
      </header>

      <main className="product-viewer-layout">
        <section className="product-viewer-stage" aria-label="Área do produto">
          {product.modelUrl ? (
            <>
              <div ref={mountRef} className="product-viewer-canvas" />
              {loading && <div className="product-viewer-loading"><span /><strong>CARREGANDO MODELO</strong></div>}
              {error && (
                <div className="product-viewer-error">
                  <strong>MODELO 3D INDISPONÍVEL</strong>
                  <span>{error}</span>
                  {product.image && <img src={product.image} alt={product.name} />}
                </div>
              )}
              {hasModel && !loading && (
                <button type="button" className="product-viewer-reset" onClick={resetView} aria-label="Restaurar posição inicial">
                  <RotateCcw size={16} /> RESTAURAR
                </button>
              )}
            </>
          ) : (
            <ImageViewer product={product} />
          )}
          <div className="product-viewer-interaction">
            <Move3d size={16} />
            <span>ARRASTE PARA MOVER · PINÇA OU RODA PARA ZOOM</span>
          </div>
        </section>

        <aside className="product-viewer-details">
          <p className="eyebrow"><span /> MODELO AEG</p>
          <h1>{product.name}</h1>
          <p className="product-viewer-description">{product.description}</p>
          <div className="product-viewer-price">
            <strong>{product.price}</strong>
            <span>À vista</span>
            {product.installment && <small>{product.installment} no cartão</small>}
          </div>
          <button
            type="button"
            className="button button-red product-viewer-cart"
            onClick={() => onAddToCart(product)}
            disabled={product.isTemplate}
          >
            <ShoppingCart size={17} /> ADICIONAR AO CARRINHO
          </button>
        </aside>
      </main>
    </div>
  );
}
