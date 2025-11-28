"use client";
import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ShoppingBag, Clock, Star, MapPin, Menu, X, ChevronRight,
  Flame, UtensilsCrossed, Truck, Heart, CheckCircle2, Zap,
  ShieldCheck, Smartphone, Gift, ArrowRight, Search, BellRing,
  MoreHorizontal, Navigation, Plus, Minus, Mail, ChevronDown, 
  Store, Bike
} from 'lucide-react';

// --- 3D Helper: Load Three.js and helpers from CDN ---
const useThreeHelpers = () => {
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    if ((window as any).THREE && (window as any).THREE.GLTFLoader && (window as any).THREE.OrbitControls && (window as any).THREE.RGBELoader) {
      setLoaded(true);
      return;
    }

    const loadScript = (src: string) => {
      return new Promise((resolve, reject) => {
        if (document.querySelector(`script[src="${src}"]`)) {
          resolve(undefined);
          return;
        }
        const script = document.createElement('script');
        script.src = src;
        script.onload = () => resolve(undefined);
        script.onerror = reject;
        document.head.appendChild(script);
      });
    };

    loadScript('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js')
      .then(() => Promise.all([
        loadScript('https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js'),
        loadScript('https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js'),
        loadScript('https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/RGBELoader.js')
      ]))
      .then(() => setLoaded(true))
      .catch(err => console.error("Failed to load Three.js scripts", err));

  }, []);
  return loaded;
};

// --- Component: 3D Hero Burger (Realistic GLTF Model with IBL) ---
const Hero3D = () => {
  const mountRef = useRef(null);
  const threeLoaded = useThreeHelpers();
  const modelRef = useRef(null);

  useEffect(() => {
    if (!threeLoaded || !mountRef.current) return;

    const THREE = (window as any).THREE;
    const width = (mountRef.current as any).clientWidth;
    const height = (mountRef.current as any).clientHeight;
    
    // Scene & Camera
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 100);
    camera.position.set(0, 2, 5);

    // Renderer
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0; 
    (mountRef.current as any).appendChild(renderer.domElement);

    // Controls
    const controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.enableZoom = false;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 1.5;
    controls.minPolarAngle = Math.PI / 4; 
    controls.maxPolarAngle = Math.PI / 1.5;

    // Environment Map
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    pmremGenerator.compileEquirectangularShader();

    // FIXED: Used jsDelivr for reliable CDN access to avoid loading errors
    new THREE.RGBELoader()
        .setDataType(THREE.UnsignedByteType)
        .load('https://cdn.jsdelivr.net/gh/krisztianorban/public-models@main/shanghai_bund_1k.hdr', (texture: any) => {
            const envMap = pmremGenerator.fromEquirectangular(texture).texture;
            scene.environment = envMap;
            texture.dispose();
            pmremGenerator.dispose();
        });

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.2); 
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 0.8);
    keyLight.position.set(5, 5, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.bias = -0.0001;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xffecd1, 0.4);
    fillLight.position.set(-5, 3, 5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 0.3); 
    rimLight.position.set(0, 5, -5);
    scene.add(rimLight);

    // Load GLTF Model
    const loader = new THREE.GLTFLoader();
    // Using a realistic burger model
    const modelUrl = '/model.gltf';

    loader.load(
        modelUrl,
        (gltf: any) => {
            const model = gltf.scene;
            (modelRef as any).current = model;
            const box = new THREE.Box3().setFromObject(model);
            const center = box.getCenter(new THREE.Vector3());
            model.position.sub(center); 
            model.position.y += 0; // Adjusted for this specific model
            model.scale.setScalar(0.4); // Adjusted scale for this specific model
            model.traverse((child: any) => {
                if (child.isMesh) {
                    child.castShadow = true;
                    child.receiveShadow = true;
                    if (child.material) {
                        child.material.envMapIntensity = 1.5; 
                        child.material.needsUpdate = true;
                    }
                }
            });
            scene.add(model);
        },
        undefined,
        (error: any) => { 
            console.error('An error happened loading the model:', error);
            // Create a realistic procedural burger
            const createRealisticBurger = () => {
                const group = new THREE.Group();
                
                // Top Bun
                const bunGeometry = new THREE.CylinderGeometry(1.0, 1.0, 0.25, 64, 16, false);
                const bunMaterial = new THREE.MeshStandardMaterial({ 
                    color: 0xC87537,
                    roughness: 0.7,
                    metalness: 0.0,
                    map: undefined
                });
                const topBun = new THREE.Mesh(bunGeometry, bunMaterial);
                topBun.position.y = 0.85;
                topBun.castShadow = true;
                topBun.receiveShadow = true;
                group.add(topBun);
                
                // Add bumpy texture to bun using bump scale
                topBun.geometry.computeVertexNormals();
                
                // Lettuce
                const lettuceGeometry = new THREE.CylinderGeometry(0.95, 0.95, 0.08, 64);
                const lettuceMaterial = new THREE.MeshStandardMaterial({ 
                    color: 0x2D5016,
                    roughness: 0.9,
                    metalness: 0.0
                });
                const lettuce = new THREE.Mesh(lettuceGeometry, lettuceMaterial);
                lettuce.position.y = 0.54;
                lettuce.castShadow = true;
                lettuce.receiveShadow = true;
                group.add(lettuce);
                
                // Tomato Slice
                const tomatoGeometry = new THREE.CylinderGeometry(0.92, 0.92, 0.1, 64);
                const tomatoMaterial = new THREE.MeshStandardMaterial({ 
                    color: 0xE63946,
                    roughness: 0.8,
                    metalness: 0.0
                });
                const tomato = new THREE.Mesh(tomatoGeometry, tomatoMaterial);
                tomato.position.y = 0.38;
                tomato.castShadow = true;
                tomato.receiveShadow = true;
                group.add(tomato);
                
                // Cheese
                const cheeseGeometry = new THREE.CylinderGeometry(0.9, 0.9, 0.05, 64);
                const cheeseMaterial = new THREE.MeshStandardMaterial({ 
                    color: 0xFFD700,
                    roughness: 0.4,
                    metalness: 0.2
                });
                const cheese = new THREE.Mesh(cheeseGeometry, cheeseMaterial);
                cheese.position.y = 0.26;
                cheese.castShadow = true;
                cheese.receiveShadow = true;
                group.add(cheese);
                
                // Beef Patty 1
                const pattyGeometry = new THREE.CylinderGeometry(0.95, 0.95, 0.15, 64, 16, false);
                const pattyMaterial = new THREE.MeshStandardMaterial({ 
                    color: 0x3E2723,
                    roughness: 0.85,
                    metalness: 0.0
                });
                const patty1 = new THREE.Mesh(pattyGeometry, pattyMaterial);
                patty1.position.y = 0.065;
                patty1.castShadow = true;
                patty1.receiveShadow = true;
                group.add(patty1);
                
                // Lettuce 2
                const lettuce2 = lettuce.clone();
                lettuce2.position.y = -0.1;
                group.add(lettuce2);
                
                // Beef Patty 2
                const patty2 = patty1.clone();
                patty2.position.y = -0.25;
                group.add(patty2);
                
                // Bottom Bun
                const bottomBunGeometry = new THREE.CylinderGeometry(1.0, 1.0, 0.25, 64, 16, false);
                const bottomBun = new THREE.Mesh(bottomBunGeometry, bunMaterial);
                bottomBun.position.y = -0.6;
                bottomBun.castShadow = true;
                bottomBun.receiveShadow = true;
                group.add(bottomBun);
                
                group.scale.setScalar(0.6);
                return group;
            };
            
            if (!modelRef.current) {
                modelRef.current = createRealisticBurger();
                scene.add(modelRef.current);
            }
        }
    );

    const animate = () => {
      requestAnimationFrame(animate);
      controls.update();
      if ((modelRef as any).current) {
          (modelRef as any).current.position.y = Math.sin(Date.now() * 0.001) * 0.05 + 0.2;
      }
      renderer.render(scene, camera);
    };
    animate();
    
    const handleResize = () => {
        if (!mountRef.current) return;
        const w = (mountRef.current as any).clientWidth;
        const h = (mountRef.current as any).clientHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (mountRef.current && renderer.domElement) {
        (mountRef.current as any).removeChild(renderer.domElement);
      }
      controls.dispose();
    };
  }, [threeLoaded]);

  return <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />;
};

// --- Component: Dynamic Phone Screen Animation ---
const PhoneScreen = () => {
  return (
    <div className="w-full h-full bg-slate-50 relative overflow-hidden flex flex-col font-sans">
        <div className="h-8 w-full flex justify-between items-center px-6 pt-2 z-20 text-[10px] font-bold text-slate-800">
            <span>9:41</span>
            <div className="flex gap-1.5">
                <div className="w-4 h-4 rounded-full bg-slate-800 flex items-center justify-center text-white text-[8px]"><Zap size={8} fill="currentColor"/></div>
            </div>
        </div>
        <div className="flex-1 overflow-hidden relative pt-4 px-4 space-y-4">
            <div className="flex justify-between items-end mb-4">
                <div>
                    <p className="text-xs text-slate-400 font-medium">Delivering to</p>
                    <div className="flex items-center gap-1 text-slate-800 font-bold text-sm">
                        Home <ChevronRight size={12}/>
                    </div>
                </div>
                <div className="w-8 h-8 rounded-full bg-slate-200 border-2 border-white shadow-sm overflow-hidden">
                    <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="User" />
                </div>
            </div>
            <div className="space-y-3 animate-scroll-vertical">
                <div className="w-full bg-slate-900 rounded-2xl p-4 text-white shadow-lg relative overflow-hidden group">
                     <div className="absolute right-0 top-0 w-24 h-24 bg-red-500 rounded-full blur-[40px] opacity-50 group-hover:opacity-70 transition-opacity"></div>
                     <p className="text-xs font-medium text-slate-300 mb-1">Special Offer</p>
                     <h3 className="text-lg font-bold leading-tight mb-2">30% OFF <br/>Sushi Sets</h3>
                     <button className="bg-white text-slate-900 text-[10px] font-bold px-3 py-1.5 rounded-full">Order Now</button>
                </div>
                {[
                    {name: "Burger King", time: "15-20 min", rating: "4.8", img: "https://cdn-icons-png.flaticon.com/512/3075/3075977.png", color: "bg-orange-50"},
                    {name: "Pizza Hut", time: "25-30 min", rating: "4.5", img: "https://cdn-icons-png.flaticon.com/512/3595/3595458.png", color: "bg-red-50"},
                    {name: "Starbucks", time: "10-15 min", rating: "4.9", img: "https://cdn-icons-png.flaticon.com/512/2405/2405597.png", color: "bg-yellow-50"},
                    {name: "Subway", time: "20-25 min", rating: "4.6", img: "https://cdn-icons-png.flaticon.com/512/2913/2913456.png", color: "bg-green-50"}
                ].map((item, i) => (
                    <div key={i} className="bg-white p-3 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-3">
                        <div className={`w-12 h-12 ${item.color} rounded-xl flex items-center justify-center`}>
                            <img src={item.img} className="w-8 h-8 object-contain" alt=""/>
                        </div>
                        <div className="flex-1">
                            <h4 className="text-sm font-bold text-slate-800">{item.name}</h4>
                            <p className="text-[10px] text-slate-400">{item.time} • Free Delivery</p>
                        </div>
                        <div className="bg-slate-50 px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1">
                            <Star size={8} className="fill-yellow-400 text-yellow-400"/> {item.rating}
                        </div>
                    </div>
                ))}
            </div>
        </div>
        <div className="absolute bottom-8 left-4 right-4 z-30">
             <div className="bg-white/90 backdrop-blur-md p-3 rounded-2xl shadow-xl border border-white/50 flex items-center gap-3 animate-slide-up-fade">
                 <div className="bg-green-100 p-2 rounded-full text-green-600">
                     <Truck size={16} />
                 </div>
                 <div className="flex-1">
                     <p className="text-[10px] font-bold text-slate-800">Order Picked Up</p>
                     <p className="text-[10px] text-slate-500">Your driver is 5 mins away</p>
                 </div>
             </div>
        </div>
        <div className="h-16 bg-white border-t border-slate-100 flex justify-around items-center px-4 relative z-20">
             <div className="text-red-500"><Navigation size={20} fill="currentColor"/></div>
             <div className="text-slate-300"><Search size={20}/></div>
             <div className="text-slate-300"><ShoppingBag size={20}/></div>
             <div className="text-slate-300"><Heart size={20}/></div>
        </div>
    </div>
  );
};

// --- Component: Professional Card ---
const ProCard = ({ children, className, onClick }: any) => {
    return (
        <div 
            onClick={onClick}
            className={`
                group relative transition-all duration-500 ease-out 
                hover:-translate-y-2 hover:shadow-[0_20px_40px_-15px_rgba(239,68,68,0.15)]
                border border-transparent hover:border-red-100
                ${className}
            `}
        >
            {children}
        </div>
    );
};

// --- Component: FAQ Item ---
const FAQItem = ({ question, answer, isOpen, toggle }: any) => {
    return (
        <div className="border-b border-slate-100 last:border-0">
            <button 
                onClick={toggle}
                className="w-full flex justify-between items-center py-6 text-left group"
            >
                <span className={`text-lg font-bold transition-colors ${isOpen ? 'text-red-600' : 'text-slate-800 group-hover:text-red-600'}`}>
                    {question}
                </span>
                <div className={`p-2 rounded-full transition-all ${isOpen ? 'bg-red-50 text-red-600 rotate-180' : 'bg-slate-50 text-slate-400 group-hover:bg-red-50 group-hover:text-red-600'}`}>
                    <ChevronDown size={20} />
                </div>
            </button>
            <div className={`overflow-hidden transition-all duration-300 ${isOpen ? 'max-h-48 opacity-100 pb-6' : 'max-h-0 opacity-0'}`}>
                <p className="text-slate-500 leading-relaxed">{answer}</p>
            </div>
        </div>
    );
};

const App = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);
  const [email, setEmail] = useState('');
  const [cart, setCart] = useState<Array<{ name: string; price: string }>>([]);
  const router = useRouter();

  const slugify = (s: string) => s.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9\-]/g, '');

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Navigation handlers (wired to router or to-page scrolling)
  const handleSignIn = () => {
    (router as any).push('/login');
  };

  const handleGetApp = () => {
    const el = document.getElementById('get-app');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    (router as any).push('/download');
  };

  const handleOrderNow = () => {
    const menuSection = document.getElementById('menu');
    menuSection?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleViewMenu = () => {
    const menuSection = document.getElementById('menu');
    menuSection?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleClaimOffer = () => {
    const offers = document.getElementById('offers');
    if (offers) {
      offers.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    (router as any).push('/offers');
  };

  const handleStartTrial = () => {
    const offers = document.getElementById('offers');
    if (offers) {
      offers.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    (router as any).push('/offers');
  };

  const handleCategoryClick = (category: string) => {
    (router as any).push(`/search?category=${encodeURIComponent(category)}`);
  };

  const handleRestaurantClick = (restaurantName: string) => {
    const slug = slugify(restaurantName);
    (router as any).push(`/restaurants/${slug}`);
  };

  const handleAddToCart = (dishName: string, price: string) => {
    setCart((prev) => [...prev, { name: dishName, price }]);
    // Non-blocking confirmation
    console.info(`${dishName} added to cart`);
  };

  const handlePartnerSignup = () => {
    (router as any).push('/partners/signup');
  };

  const handleSeeAllCategories = () => {
    (router as any).push('/categories');
  };

  const handleSubscribe = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email) {
      alert('Please enter an email address');
      return;
    }
    try {
      // Try posting to a subscription API if available
      await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      alert(`Successfully subscribed with ${email}!`);
      setEmail('');
    } catch (err) {
      console.error(err);
      alert('Subscription failed — please try again later.');
    }
  };

  const handleAppStoreClick = () => {
    window.open('https://apps.apple.com', '_blank');
  };

  const handleGooglePlayClick = () => {
    window.open('https://play.google.com', '_blank');
  };

  const handleSocialMediaClick = (network = 'twitter') => {
    const urls: Record<string, string> = {
      twitter: 'https://twitter.com',
      instagram: 'https://instagram.com',
      facebook: 'https://facebook.com'
    };
    window.open(urls[network] || urls.twitter, '_blank');
  };

  const handleLogoClick = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div suppressHydrationWarning className="min-h-screen bg-[#FDFDFD] font-sans text-slate-900 selection:bg-red-500 selection:text-white overflow-x-hidden relative">
      
      {/* Backgrounds */}
      <div className="fixed inset-0 z-0 opacity-[0.6] pointer-events-none mix-blend-multiply" 
           style={{
             backgroundImage: 'url("https://www.transparenttextures.com/patterns/cubes.png")',
             backgroundSize: '40px 40px'
           }}>
      </div>
      <div className="fixed top-[-10%] left-[-10%] w-[800px] h-[800px] bg-red-500/5 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="fixed bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-orange-500/5 rounded-full blur-[100px] pointer-events-none"></div>

      {/* Navigation */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? 'bg-white/80 backdrop-blur-xl shadow-lg shadow-slate-200/5 py-3' : 'bg-transparent py-6'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <div className="flex items-center gap-3 cursor-pointer group" onClick={handleLogoClick}>
            <div className="relative">
                <div className="absolute inset-0 bg-red-500 rounded-xl blur opacity-20 group-hover:opacity-40 transition-opacity duration-300"></div>
                <div className="bg-gradient-to-br from-red-600 to-red-500 text-white p-2.5 rounded-xl shadow-lg relative z-10 transition-transform duration-300 group-hover:-translate-y-0.5">
                    <UtensilsCrossed size={22} />
                </div>
            </div>
            <span className="text-2xl font-bold tracking-tight text-slate-900 group-hover:text-red-600 transition-colors">Tomato.</span>
          </div>

          <div className="hidden md:flex items-center space-x-10">
            {['Menu', 'Offers', 'Restaurants', 'Community'].map((item) => (
              <a key={item} href={`#${item.toLowerCase()}`} className="text-sm font-semibold text-slate-600 hover:text-red-600 transition-colors relative group">
                {item}
                <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-1 h-1 bg-red-500 rounded-full opacity-0 group-hover:opacity-100 transition-all"></span>
              </a>
            ))}
          </div>

          <div className="hidden md:flex items-center space-x-5">
            <button onClick={handleSignIn} className="text-slate-600 font-medium hover:text-red-600 transition-colors text-sm">Sign in</button>
            <button onClick={handleGetApp} className="bg-slate-900 hover:bg-slate-800 text-white px-6 py-2.5 rounded-full text-sm font-bold transition-all duration-300 shadow-xl hover:shadow-slate-900/20 hover:-translate-y-0.5 active:translate-y-0">
              Get App
            </button>
          </div>

          <button className="md:hidden p-2 text-slate-600" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="relative z-10 pt-32 pb-20 lg:pt-36 lg:pb-32 px-4 max-w-7xl mx-auto flex flex-col items-center text-center">
        <div className="w-full h-[450px] md:h-[550px] relative mb-2 -mt-10">
            <div className="absolute inset-0 z-10 cursor-grab active:cursor-grabbing">
                <Hero3D />
            </div>
            {/* Floating Elements */}
            <div className="absolute top-[20%] left-[5%] hidden lg:block animate-float-delayed z-20">
                 <div className="bg-white/70 backdrop-blur-xl p-4 rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.05)] border border-white/60 flex items-center gap-4 w-52 hover:-translate-y-1 transition-transform duration-300 cursor-default">
                    <div className="bg-green-500/10 p-2.5 rounded-full text-green-600 shadow-inner"><CheckCircle2 size={20}/></div>
                    <div className="text-left">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Status</p>
                        <p className="text-sm font-bold text-slate-800">Delivered</p>
                    </div>
                 </div>
            </div>
            <div className="absolute bottom-[20%] right-[5%] hidden lg:block animate-float z-20">
                 <div className="bg-white/70 backdrop-blur-xl p-4 rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.05)] border border-white/60 flex items-center gap-4 w-60 hover:-translate-y-1 transition-transform duration-300 cursor-default">
                    <div className="bg-orange-500/10 p-2.5 rounded-full text-orange-600 shadow-inner"><Flame size={20}/></div>
                    <div className="text-left">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Popular</p>
                        <p className="text-sm font-bold text-slate-800">Double Cheeseburger</p>
                    </div>
                 </div>
            </div>
        </div>

        <h1 className="text-6xl md:text-8xl font-black text-slate-900 tracking-tighter leading-[0.95] mb-8 max-w-5xl z-30 relative drop-shadow-sm selection:bg-orange-200">
          Taste the <span className="text-transparent bg-clip-text bg-linear-to-r from-red-600 via-orange-500 to-red-600 animate-gradient-x inline-block cursor-default">Future</span>
          <br className="hidden md:block" />
          <span className="text-5xl md:text-7xl font-extrabold text-slate-800">of Food Delivery.</span>
        </h1>
        
        <p className="text-xl md:text-2xl text-slate-500 mb-12 max-w-2xl leading-relaxed font-medium z-30 relative">
          AI-powered logistics meets <span className="text-red-500 font-semibold underline decoration-red-200 decoration-2 underline-offset-4">Michelin-star quality</span>. 
          Freshness you can feel.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-6 z-30 relative">
          <button onClick={handleOrderNow} className="group relative bg-red-600 text-white px-10 py-5 rounded-full text-xl font-bold shadow-2xl shadow-red-500/30 overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-red-500/50">
             <div className="absolute inset-0 w-full h-full bg-linear-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-shimmer"></div>
             <span className="relative flex items-center gap-3">
               Order Now <ChevronRight size={24} className="group-hover:translate-x-1 transition-transform" />
             </span>
          </button>
          <button onClick={handleViewMenu} className="group bg-white/50 backdrop-blur-sm hover:bg-white text-slate-700 border border-slate-200 px-10 py-5 rounded-full text-xl font-bold shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 hover:border-red-100">
            View Menu
          </button>
        </div>
      </main>

      {/* Feature Strip */}
      <div className="w-full relative z-20 px-4 -mt-10 mb-24">
        <div className="max-w-7xl mx-auto bg-white/60 backdrop-blur-xl border border-white/40 rounded-[2.5rem] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.05)] p-12 grid grid-cols-2 md:grid-cols-4 gap-12">
           {[
             { icon: <Clock size={28} className="text-red-500" />, title: "30 Min Delivery", desc: "Or it's on us" },
             { icon: <ShoppingBag size={28} className="text-orange-500" />, title: "No Minimum", desc: "Order small or big" },
             { icon: <MapPin size={28} className="text-blue-500" />, title: "Live GPS", desc: "Track every step" },
             { icon: <Heart size={28} className="text-pink-500" />, title: "Diet Friendly", desc: "Calorie counts" },
           ].map((feat, idx) => (
             <div key={idx} className="flex flex-col items-center text-center group hover:-translate-y-1 transition-transform duration-500 cursor-default">
               <div className="mb-5 p-5 rounded-2xl bg-white shadow-sm border border-slate-50 group-hover:shadow-md group-hover:border-red-50 transition-all duration-500">
                 {feat.icon}
               </div>
               <h3 className="font-bold text-slate-800 text-lg mb-2">{feat.title}</h3>
               <p className="text-sm text-slate-500 font-medium leading-relaxed">{feat.desc}</p>
             </div>
           ))}
        </div>
      </div>

      {/* NEW: Special Offers Banner */}
      <section id="offers" className="max-w-7xl mx-auto px-4 mb-24 relative z-20">
         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div className="bg-linear-to-br from-red-500 to-red-600 rounded-[2.5rem] p-10 text-white relative overflow-hidden group hover:-translate-y-2 transition-transform duration-500 shadow-2xl shadow-red-500/20">
                 <div className="absolute -right-10 -top-10 w-48 h-48 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700"></div>
                 <span className="bg-white/20 backdrop-blur-sm text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-4 inline-block">Limited Time</span>
                 <h3 className="text-4xl font-black mb-2">50% OFF</h3>
                 <p className="text-red-100 font-medium text-lg mb-8 max-w-xs">On your first order from any gourmet restaurant.</p>
                 <button onClick={handleClaimOffer} className="bg-white text-red-600 px-6 py-3 rounded-xl font-bold text-sm shadow-lg hover:bg-red-50 transition-colors flex items-center gap-2">
                    Claim Offer <ArrowRight size={16}/>
                 </button>
             </div>
             <div className="bg-linear-to-br from-slate-900 to-slate-800 rounded-[2.5rem] p-10 text-white relative overflow-hidden group hover:-translate-y-2 transition-transform duration-500 shadow-2xl shadow-slate-900/20">
                 <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-orange-500/20 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700"></div>
                 <span className="bg-orange-500/20 text-orange-300 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-4 inline-block">Free Delivery</span>
                 <h3 className="text-4xl font-black mb-2">Zero Fees</h3>
                 <p className="text-slate-400 font-medium text-lg mb-8 max-w-xs">Unlimited free delivery for the first month.</p>
                 <button onClick={handleStartTrial} className="bg-orange-500 text-white px-6 py-3 rounded-xl font-bold text-sm shadow-lg hover:bg-orange-600 transition-colors flex items-center gap-2">
                    Start Trial <ArrowRight size={16}/>
                 </button>
             </div>
         </div>
      </section>

      {/* Categories (Menu) */}
      <section id="menu" className="max-w-7xl mx-auto px-4 py-10 relative z-20">
        <div className="flex justify-between items-end mb-16">
          <div>
            <span className="px-4 py-1.5 rounded-full bg-red-50 border border-red-100 text-red-600 text-xs font-bold mb-4 inline-block tracking-widest uppercase">Categories</span>
            <h2 className="text-4xl font-extrabold text-slate-900 mb-2">Eat what makes you <span className="text-red-500 italic font-serif">happy</span></h2>
          </div>
          <a href="#" onClick={(e) => { e.preventDefault(); handleSeeAllCategories(); }} className="hidden md:flex items-center text-slate-400 font-bold hover:text-red-600 transition-colors gap-2 group">
            See all categories <div className="bg-slate-100 p-2 rounded-full group-hover:bg-red-50 transition-colors"><ArrowRight size={16} /></div>
          </a>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          {[
            { name: "Burger", img: "https://cdn-icons-png.flaticon.com/512/3075/3075977.png", bg: "hover:bg-orange-50/50" },
            { name: "Pizza", img: "https://cdn-icons-png.flaticon.com/512/3595/3595458.png", bg: "hover:bg-red-50/50" },
            { name: "Sushi", img: "https://cdn-icons-png.flaticon.com/512/2252/2252075.png", bg: "hover:bg-blue-50/50" },
            { name: "Healthy", img: "https://cdn-icons-png.flaticon.com/512/2913/2913456.png", bg: "hover:bg-green-50/50" },
            { name: "Dessert", img: "https://cdn-icons-png.flaticon.com/512/3143/3143657.png", bg: "hover:bg-pink-50/50" },
            { name: "Drinks", img: "https://cdn-icons-png.flaticon.com/512/2405/2405597.png", bg: "hover:bg-yellow-50/50" },
          ].map((cat, i) => (
            <ProCard key={i} className={`rounded-4xl p-6 flex flex-col items-center justify-center gap-6 cursor-pointer bg-white shadow-sm ${cat.bg}`} onClick={() => handleCategoryClick(cat.name)}>
               <div className="relative group-hover:-translate-y-2 transition-transform duration-500">
                   <div className="absolute inset-0 bg-linear-to-b from-transparent to-black/5 blur-xl rounded-full scale-75 opacity-0 group-hover:opacity-100 transition-opacity duration-500 translate-y-4"></div>
                   <img src={cat.img} alt={cat.name} className="w-20 h-20 object-contain drop-shadow-md relative z-10" />
               </div>
               <span className="font-bold text-slate-700 text-lg group-hover:text-slate-900 transition-colors">{cat.name}</span>
            </ProCard>
          ))}
        </div>
      </section>

      {/* NEW: Featured Restaurants */}
      <section id="restaurants" className="max-w-7xl mx-auto px-4 py-20">
         <div className="text-center mb-16">
            <span className="text-orange-500 font-bold tracking-widest text-xs uppercase mb-3 block">Curated</span>
            <h2 className="text-4xl font-black text-slate-900">Trending Restaurants</h2>
         </div>
         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
                { name: "Urban Burger Co.", rating: "4.9", time: "20-25 min", type: "American", img: "https://images.unsplash.com/photo-1550547660-d9450f859349?q=80&w=1000&auto=format&fit=crop" },
                { name: "Sakura Sushi", rating: "4.8", time: "30-40 min", type: "Japanese", img: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?q=80&w=1000&auto=format&fit=crop" },
                { name: "La Dolce Vita", rating: "4.7", time: "25-35 min", type: "Italian", img: "https://images.unsplash.com/photo-1626844131082-256783844137?q=80&w=1000&auto=format&fit=crop" },
            ].map((rest, i) => (
                <div key={i} onClick={() => handleRestaurantClick(rest.name)} className="bg-white rounded-4xl p-4 shadow-sm hover:shadow-xl transition-all duration-500 group border border-slate-100 hover:-translate-y-2 cursor-pointer">
                    <div className="h-48 rounded-3xl overflow-hidden relative mb-4">
                        <img src={rest.img} alt={rest.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"/>
                        <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md px-2 py-1 rounded-lg text-xs font-bold flex items-center gap-1">
                            <Star size={12} className="fill-yellow-400 text-yellow-400"/> {rest.rating}
                        </div>
                    </div>
                    <div className="px-2 pb-2">
                        <h3 className="text-xl font-bold text-slate-900 mb-1">{rest.name}</h3>
                        <div className="flex items-center gap-4 text-sm text-slate-500">
                            <span className="bg-slate-50 px-2 py-1 rounded-md">{rest.type}</span>
                            <span className="flex items-center gap-1"><Clock size={14}/> {rest.time}</span>
                        </div>
                    </div>
                </div>
            ))}
         </div>
      </section>

      {/* NEW: Menu Highlights / Top Dishes */}
      <section className="py-20 bg-slate-50/50">
         <div className="max-w-7xl mx-auto px-4">
            <h2 className="text-3xl font-extrabold text-slate-900 mb-10">Top Rated Dishes</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { name: "Spicy Ramen", price: "$14.00", cal: "450 cal", img: "🍜" },
                    { name: "Avocado Toast", price: "$12.50", cal: "320 cal", img: "🥑" },
                    { name: "Double Smash", price: "$16.00", cal: "800 cal", img: "🍔" },
                    { name: "Poke Bowl", price: "$18.50", cal: "400 cal", img: "🥗" }
                ].map((dish, i) => (
                    <div key={i} className="bg-white p-6 rounded-4xl flex flex-col gap-4 border border-slate-100 hover:border-red-200 transition-colors group">
                        <div className="flex justify-between items-start">
                            <span className="text-4xl bg-slate-50 w-16 h-16 rounded-2xl flex items-center justify-center">{dish.img}</span>
                            <button onClick={() => handleAddToCart(dish.name, dish.price)} className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center text-slate-400 hover:bg-red-500 hover:text-white hover:border-red-500 transition-all">
                                <Plus size={16}/>
                            </button>
                        </div>
                        <div>
                            <h4 className="font-bold text-slate-900 text-lg">{dish.name}</h4>
                            <p className="text-slate-400 text-xs mb-3">{dish.cal}</p>
                            <span className="font-bold text-red-600">{dish.price}</span>
                        </div>
                    </div>
                ))}
            </div>
         </div>
      </section>

      {/* Solutions Section - Phone Animation */}
      <section className="py-32 bg-[#0F1115] relative overflow-hidden rounded-t-[4rem] mt-20">
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-red-600/10 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-[800px] h-[800px] bg-blue-600/5 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10"></div>

        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="flex flex-col lg:flex-row items-center gap-20">
             <div className="lg:w-1/2 space-y-12">
                 <div>
                    <span className="text-red-400 font-bold tracking-widest text-xs uppercase mb-4 block">Technology</span>
                    <h2 className="text-5xl md:text-6xl font-black text-white mb-6 leading-tight">Solve your hunger <br/>with <span className="text-transparent bg-clip-text bg-linear-to-r from-red-400 to-orange-400">precision.</span></h2>
                    <p className="text-slate-400 text-lg leading-relaxed max-w-lg">Our neural engine learns your taste buds to suggest the perfect meal before you even know you're hungry.</p>
                 </div>
                 <div className="space-y-8">
                     {[
                         { title: "Smart Cravings", desc: "Predictive ordering based on your history.", icon: <Zap className="text-yellow-400" /> },
                         { title: "Real-time Tracking", desc: "Watch your delivery partner on a live 3D map.", icon: <MapPin className="text-red-400" /> },
                         { title: "Quality Guarantee", desc: "Money back if the food temperature isn't right.", icon: <ShieldCheck className="text-green-400" /> }
                     ].map((item, i) => (
                         <div key={i} className="flex gap-6 items-start group p-4 rounded-2xl hover:bg-white/5 transition-colors border border-transparent hover:border-white/5 cursor-default">
                             <div className="bg-slate-800/50 p-4 rounded-2xl group-hover:bg-slate-800 transition-colors shadow-lg ring-1 ring-white/10">
                                 {item.icon}
                             </div>
                             <div>
                                 <h3 className="text-xl font-bold text-white mb-2">{item.title}</h3>
                                 <p className="text-slate-400 leading-relaxed">{item.desc}</p>
                             </div>
                         </div>
                     ))}
                 </div>
             </div>
             <div className="lg:w-1/2 flex justify-center perspective-1000">
                  <div className="relative w-[320px] h-[640px] bg-slate-900 rounded-[3rem] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] border-8 border-slate-800 ring-1 ring-white/20 transform rotate-y-[-10deg] hover:rotate-y-0 transition-transform duration-700 ease-out-expo overflow-hidden">
                      <div className="absolute top-0 inset-x-0 h-8 bg-slate-900 z-50 flex justify-center"><div className="w-24 h-6 bg-black rounded-b-xl"></div></div>
                      <PhoneScreen />
                      <div className="absolute inset-0 pointer-events-none rounded-[2.5rem] shadow-inner ring-1 ring-white/10 z-50"></div>
                      <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-white/5 to-transparent pointer-events-none z-50"></div>
                  </div>
             </div>
          </div>
        </div>
      </section>
      
      {/* NEW: Mobile App Promo (Explicit) */}
      <section id="get-app" className="bg-red-600 py-16">
          <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-10">
              <div className="text-white text-center md:text-left">
                  <h3 className="text-3xl font-black mb-4">Get the full experience</h3>
                  <p className="text-red-100 max-w-md mb-8">Download the Tomato app for exclusive mobile-only offers and real-time tracking.</p>
                  <div className="flex gap-4 justify-center md:justify-start">
                      <button onClick={handleAppStoreClick} className="bg-black text-white px-5 py-3 rounded-xl font-bold text-sm hover:scale-105 transition-transform flex items-center gap-2">
                        <Smartphone size={18}/> App Store
                      </button>
                      <button onClick={handleGooglePlayClick} className="bg-black text-white px-5 py-3 rounded-xl font-bold text-sm hover:scale-105 transition-transform flex items-center gap-2">
                         <div className="rotate-90"><ChevronRight size={18}/></div> Google Play
                      </button>
                  </div>
              </div>
              <div className="flex gap-4 opacity-50">
                   {/* Abstract phone outlines */}
                   <div className="w-32 h-64 border-4 border-white/30 rounded-[2rem] transform rotate-12"></div>
                   <div className="w-32 h-64 border-4 border-white/30 rounded-[2rem] transform -rotate-6 mt-10"></div>
              </div>
          </div>
      </section>

      {/* NEW: Order Tracking Visualization */}
      <section className="py-24 bg-white">
          <div className="max-w-7xl mx-auto px-4 text-center">
             <h2 className="text-3xl font-extrabold text-slate-900 mb-16">Track every step</h2>
             <div className="relative flex flex-col md:flex-row justify-between items-center max-w-4xl mx-auto">
                 {/* Connecting Line */}
                 <div className="absolute top-8 left-0 w-full h-1 bg-slate-100 hidden md:block -z-10"></div>
                 <div className="absolute top-8 left-0 w-1/2 h-1 bg-red-500 hidden md:block -z-10 animate-pulse"></div>

                 {[
                     { step: "Order Placed", icon: <ShoppingBag size={20}/>, active: true },
                     { step: "Preparing", icon: <Flame size={20}/>, active: true },
                     { step: "On the Way", icon: <Bike size={20}/>, active: true },
                     { step: "Delivered", icon: <CheckCircle2 size={20}/>, active: false },
                 ].map((s, i) => (
                     <div key={i} className="flex flex-col items-center gap-4 bg-white p-4 md:p-0">
                         <div className={`w-16 h-16 rounded-full flex items-center justify-center text-white shadow-xl transition-all ${s.active ? 'bg-red-500 scale-110' : 'bg-slate-200 text-slate-400'}`}>
                             {s.icon}
                         </div>
                         <span className={`font-bold ${s.active ? 'text-slate-900' : 'text-slate-400'}`}>{s.step}</span>
                     </div>
                 ))}
             </div>
          </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-32 bg-slate-50 relative">
        <div className="max-w-7xl mx-auto px-4">
           <div className="text-center mb-20">
               <span className="text-red-500 font-bold tracking-widest text-xs uppercase mb-3 block">Community</span>
               <h2 className="text-4xl font-black text-slate-900">Loved by <span className="underline decoration-red-500 decoration-4 underline-offset-4">Foodies</span></h2>
           </div>
           
           <div className="columns-1 md:columns-2 lg:columns-3 gap-8 space-y-8">
              {[
                { text: "The 3D food preview is insane! I can literally see the texture of the burger before ordering.", name: "John D.", role: "Tech Reviewer", bg: "bg-white", },
                { text: "Finally an app that understands 'Spicy'. The customization options are top tier.", name: "Sarah W.", role: "Chef", bg: "bg-red-600 text-white", dark: true },
                { text: "Delivery was faster than expected. The drone delivery option is the future!", name: "Mike T.", role: "Early Adopter", bg: "bg-white", },
                { text: "Cleanest UI I've ever used. It feels like using an expensive gadget.", name: "Emily R.", role: "UX Designer", bg: "bg-white", },
                { text: "Tomato Gold saved me $50 this week. Totally worth the subscription.", name: "Alex M.", role: "Student", bg: "bg-slate-900 text-white", dark: true },
                { text: "Customer service resolved my missing drink issue in 30 seconds via chat.", name: "Jessica P.", role: "Mom of 3", bg: "bg-white", }
              ].map((testi, i) => (
                <div key={i} className={`break-inside-avoid rounded-3xl p-8 shadow-sm hover:shadow-2xl transition-all duration-500 ${testi.bg} cursor-default hover:-translate-y-2 border border-transparent hover:border-black/5`}>
                   <div className="mb-6 flex gap-1">
                     {[1,2,3,4,5].map(star => <Star key={star} size={14} className={testi.dark ? 'text-yellow-400 fill-yellow-400' : 'text-yellow-500 fill-yellow-500'} />)}
                   </div>
                   <p className={`text-lg font-medium mb-6 leading-relaxed ${testi.dark ? 'text-white/90' : 'text-slate-600'}`}>"{testi.text}"</p>
                   <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg shadow-inner ${testi.dark ? 'bg-white/10 text-white border border-white/20' : 'bg-white text-red-600 border border-red-100'}`}>
                        {testi.name.charAt(0)}
                      </div>
                      <div>
                        <p className={`font-bold text-sm ${testi.dark ? 'text-white' : 'text-slate-900'}`}>{testi.name}</p>
                        <p className={`text-xs ${testi.dark ? 'text-white/60' : 'text-slate-400'}`}>{testi.role}</p>
                      </div>
                   </div>
                </div>
              ))}
           </div>
        </div>
      </section>

      {/* NEW: Partner With Us */}
      <section className="py-20 max-w-7xl mx-auto px-4">
          <div className="bg-slate-900 rounded-[3rem] p-12 md:p-20 flex flex-col md:flex-row items-center justify-between gap-12 relative overflow-hidden">
               <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20"></div>
               <div className="relative z-10 md:w-1/2">
                   <span className="text-red-500 font-bold uppercase tracking-widest text-xs mb-2 block">For Business</span>
                   <h2 className="text-4xl md:text-5xl font-black text-white mb-6">Grow your brand with Tomato.</h2>
                   <p className="text-slate-400 text-lg mb-8">Access millions of new customers and powerful tools to manage your deliveries.</p>
                   <button onClick={handlePartnerSignup} className="bg-white text-slate-900 px-8 py-4 rounded-full font-bold hover:bg-red-500 hover:text-white transition-all flex items-center gap-2">
                       <Store size={20}/> Partner Signup
                   </button>
               </div>
               <div className="relative z-10 md:w-1/2 flex justify-center">
                   <div className="bg-slate-800 p-8 rounded-3xl border border-slate-700 w-full max-w-sm">
                       <div className="flex items-center gap-4 mb-6">
                           <div className="w-12 h-12 bg-red-500 rounded-xl flex items-center justify-center text-white"><UtensilsCrossed/></div>
                           <div>
                               <h4 className="text-white font-bold">Restaurant Dashboard</h4>
                               <p className="text-slate-500 text-xs">Real-time Analytics</p>
                           </div>
                       </div>
                       <div className="space-y-3">
                           <div className="h-24 bg-slate-700/50 rounded-xl w-full"></div>
                           <div className="h-8 bg-slate-700/50 rounded-lg w-3/4"></div>
                           <div className="h-8 bg-slate-700/50 rounded-lg w-1/2"></div>
                       </div>
                   </div>
               </div>
          </div>
      </section>

      {/* NEW: FAQ Section */}
      <section className="py-20 bg-white max-w-4xl mx-auto px-4">
          <div className="text-center mb-16">
              <h2 className="text-3xl font-black text-slate-900">Frequently Asked Questions</h2>
          </div>
          <div className="space-y-2">
              {[
                  { q: "How fast is the delivery?", a: "We guarantee delivery within 30 minutes for local orders, or your next meal is on us." },
                  { q: "Can I customize my order?", a: "Absolutely. Our app allows granular customization for every dish, including allergy filters." },
                  { q: "Is there a minimum order value?", a: "No! Order as little or as much as you like. Small order fees may apply for orders under $10." },
                  { q: "How do I track my rider?", a: "Once your order is picked up, you can track your rider in real-time on our 3D map interface." }
              ].map((item, i) => (
                  <FAQItem 
                    key={i} 
                    question={item.q} 
                    answer={item.a} 
                    isOpen={openFaq === i} 
                    toggle={() => setOpenFaq(openFaq === i ? -1 : i)} 
                  />
              ))}
          </div>
      </section>

      {/* NEW: Newsletter */}
      <section className="py-20 bg-red-50 border-t border-red-100">
          <div className="max-w-4xl mx-auto px-4 text-center">
              <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Mail size={32}/>
              </div>
              <h2 className="text-3xl font-black text-slate-900 mb-4">Delicious updates in your inbox</h2>
              <p className="text-slate-500 mb-8">Subscribe to get special offers, free giveaways, and once-in-a-lifetime deals.</p>
              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-4 justify-center max-w-lg mx-auto">
                  <input 
                    type="email" 
                    placeholder="Enter your email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="flex-1 px-6 py-4 rounded-xl border border-red-200 focus:outline-none focus:ring-2 focus:ring-red-500 bg-white" 
                  />
                  <button type="submit" className="bg-red-600 text-white px-8 py-4 rounded-xl font-bold hover:bg-red-700 transition-colors">Subscribe</button>
              </form>
          </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-100 pt-24 pb-12">
         <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-12 mb-20">
            <div className="col-span-2 lg:col-span-2 space-y-6">
              <div className="flex items-center gap-3 cursor-pointer" onClick={handleLogoClick}>
                <div className="bg-red-500 text-white p-2.5 rounded-xl shadow-lg shadow-red-500/30">
                  <UtensilsCrossed size={24} />
                </div>
                <span className="text-2xl font-black text-slate-900">Tomato.</span>
              </div>
              <p className="text-slate-500 text-sm leading-relaxed max-w-xs">Delicious food, delivered with future-tech speed. The smartest way to eat.</p>
              <div className="flex gap-4">
                 {['twitter','instagram','facebook'].map((network, idx) => (
                   <div key={network} onClick={() => handleSocialMediaClick(network)} className="w-10 h-10 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 hover:bg-red-500 hover:text-white hover:border-red-500 transition-all cursor-pointer hover:-translate-y-1">
                    <Star size={18} />
                   </div>
                 ))}
              </div>
            </div>
            <div>
               <h4 className="font-bold text-slate-900 mb-6">Company</h4>
               <ul className="space-y-4 text-sm text-slate-500 font-medium">
                  <li><a href="#" onClick={(e) => {e.preventDefault(); window.location.href = '/about';}} className="hover:text-red-600 transition-colors">About</a></li>
                  <li><a href="#" onClick={(e) => {e.preventDefault(); window.location.href = '/careers';}} className="hover:text-red-600 transition-colors">Careers</a></li>
                  <li><a href="#" onClick={(e) => {e.preventDefault(); window.location.href = '/blog';}} className="hover:text-red-600 transition-colors">Blog</a></li>
               </ul>
            </div>
            <div>
               <h4 className="font-bold text-slate-900 mb-6">Product</h4>
               <ul className="space-y-4 text-sm text-slate-500 font-medium">
                  <li><a href="#menu" className="hover:text-red-600 transition-colors">Menu</a></li>
                  <li><a href="#" onClick={(e) => {e.preventDefault(); window.location.href = '/gold';}} className="hover:text-red-600 transition-colors">Gold</a></li>
                  <li><a href="#" onClick={(e) => {e.preventDefault(); window.location.href = '/partners';}} className="hover:text-red-600 transition-colors">Partners</a></li>
               </ul>
            </div>
            <div>
               <h4 className="font-bold text-slate-900 mb-6">Legal</h4>
               <ul className="space-y-4 text-sm text-slate-500 font-medium">
                  <li><a href="#" onClick={(e) => {e.preventDefault(); window.location.href = '/terms';}} className="hover:text-red-600 transition-colors">Terms</a></li>
                  <li><a href="#" onClick={(e) => {e.preventDefault(); window.location.href = '/privacy';}} className="hover:text-red-600 transition-colors">Privacy</a></li>
                  <li><a href="#" onClick={(e) => {e.preventDefault(); window.location.href = '/cookies';}} className="hover:text-red-600 transition-colors">Cookies</a></li>
               </ul>
            </div>
         </div>
         <div className="max-w-7xl mx-auto px-4 pt-8 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-slate-400 font-medium">
            <p>© 2024 Tomato Technologies Inc.</p>
            <div className="flex gap-8">
               <a href="#" onClick={(e) => {e.preventDefault(); window.location.href = '/privacy';}} className="hover:text-slate-600">Privacy Policy</a>
               <a href="#" onClick={(e) => {e.preventDefault(); window.location.href = '/terms';}} className="hover:text-slate-600">Terms of Service</a>
            </div>
         </div>
      </footer>

      <style>{`
        @keyframes float {
          0% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-10px) rotate(0deg); }
          100% { transform: translateY(0px) rotate(0deg); }
        }
        @keyframes scroll-vertical {
            0% { transform: translateY(0); }
            100% { transform: translateY(-100px); }
        }
        @keyframes shimmer {
            100% { transform: translateX(100%); }
        }
        @keyframes gradient-x {
            0%, 100% { background-position: 0% 50%; }
            50% { background-position: 100% 50%; }
        }
        .animate-float { animation: float 6s ease-in-out infinite; }
        .animate-float-delayed { animation: float 5s ease-in-out infinite 1s; }
        .animate-scroll-vertical { animation: scroll-vertical 10s linear infinite alternate; }
        .animate-shimmer { animation: shimmer 2.5s infinite; }
        .animate-gradient-x { background-size: 200% 200%; animation: gradient-x 15s ease infinite; }
        .ease-out-expo { transition-timing-function: cubic-bezier(0.19, 1, 0.22, 1); }
      `}</style>
    </div>
  );
};

export default App;