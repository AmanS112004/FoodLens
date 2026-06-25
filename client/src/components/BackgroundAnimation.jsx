import React, { useEffect, useRef, useState } from 'react';

export default function BackgroundAnimation() {
  const canvasRef = useRef(null);
  const [images, setImages] = useState([]);
  const [isPreloaded, setIsPreloaded] = useState(false);
  const imagesRef = useRef([]); // Hold image elements to avoid React state lag in the loop

  // Preloading parameters
  const totalFrames = 192;
  const preloadCount = 30;

  // Format filename (e.g., 00001.png)
  const getFrameUrl = (index) => {
    const padded = String(index).padStart(5, '0');
    return `/amino-animation/${padded}.png`;
  };

  useEffect(() => {
    let isComponentMounted = true;
    let animationFrameId = null;
    let lastFrameTime = performance.now();
    let currentFrameIndex = 0;

    // Determine FPS and interval (Force continuous loop under all circumstances)
    const isMobile = window.innerWidth < 768;
    const targetFPS = isMobile ? 12 : 24;
    const frameInterval = 1000 / targetFPS;

    const loadedImages = new Array(totalFrames).fill(null);
    imagesRef.current = loadedImages;

    // Canvas rendering context helper
    const renderFrame = (img) => {
      const canvas = canvasRef.current;
      if (!canvas || !img) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Clear
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Cover scaling logic (maintains aspect ratio while filling screen)
      const canvasAspect = canvas.width / canvas.height;
      const imageAspect = img.width / img.height;

      let drawWidth, drawHeight, drawX, drawY;

      if (canvasAspect > imageAspect) {
        drawWidth = canvas.width;
        drawHeight = canvas.width / imageAspect;
        drawX = 0;
        drawY = (canvas.height - drawHeight) / 2;
      } else {
        drawWidth = canvas.height * imageAspect;
        drawHeight = canvas.height;
        drawX = (canvas.width - drawWidth) / 2;
        drawY = 0;
      }

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight);
    };

    // Handle resizing
    const handleResize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;

      // Immediately redraw current frame on resize if available
      const currentImg = imagesRef.current[currentFrameIndex];
      if (currentImg) {
        renderFrame(currentImg);
      }
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    // 2. Preload first 30 frames
    let loadedPreloadCount = 0;
    const preloadFrames = async () => {
      const promises = [];
      for (let i = 1; i <= preloadCount; i++) {
        promises.push(
          new Promise((resolve) => {
            const img = new Image();
            img.src = getFrameUrl(i);
            img.onload = () => {
              if (isComponentMounted) {
                loadedImages[i - 1] = img;
                loadedPreloadCount++;
              }
              resolve();
            };
            img.onerror = resolve; // Continue on failure
          })
        );
      }

      await Promise.all(promises);
      if (isComponentMounted) {
        setIsPreloaded(true);
        // Start animation loop once preloaded frames are available
        startLoop();
        // Lazy load the rest in the background
        lazyLoadRemaining();
      }
    };

    // 3. Lazy load frames 31–192 gradually
    const lazyLoadRemaining = () => {
      let currentIndex = preloadCount + 1;

      const loadNextBatch = () => {
        if (!isComponentMounted || currentIndex > totalFrames) return;

        // Load 5 frames concurrently to keep main thread completely free
        const batchSize = 5;
        const batchPromises = [];

        for (let i = 0; i < batchSize && currentIndex <= totalFrames; i++) {
          const idx = currentIndex;
          batchPromises.push(
            new Promise((resolve) => {
              const img = new Image();
              img.src = getFrameUrl(idx);
              img.onload = () => {
                if (isComponentMounted) {
                  loadedImages[idx - 1] = img;
                }
                resolve();
              };
              img.onerror = resolve;
            })
          );
          currentIndex++;
        }

        // Wait, then schedule next batch using requestIdleCallback or setTimeout
        Promise.all(batchPromises).then(() => {
          if (window.requestIdleCallback) {
            window.requestIdleCallback(() => loadNextBatch());
          } else {
            setTimeout(loadNextBatch, 50);
          }
        });
      };

      if (window.requestIdleCallback) {
        window.requestIdleCallback(() => loadNextBatch());
      } else {
        setTimeout(loadNextBatch, 200);
      }
    };

    // 4. Animation loop
    const startLoop = () => {
      const loop = (timestamp) => {
        if (!isComponentMounted) return;

        // Pause loop when tab is hidden to save GPU cycles
        if (document.hidden) {
          animationFrameId = requestAnimationFrame(loop);
          return;
        }

        const elapsed = timestamp - lastFrameTime;

        if (elapsed >= frameInterval) {
          lastFrameTime = timestamp - (elapsed % frameInterval);

          // Find the next loaded frame. If the frame is not loaded yet,
          // scan forward to skip it and find the nearest loaded frame.
          let nextIndex = (currentFrameIndex + 1) % totalFrames;
          let checkCount = 0;
          
          while (!loadedImages[nextIndex] && checkCount < totalFrames) {
            nextIndex = (nextIndex + 1) % totalFrames;
            checkCount++;
          }
          
          if (loadedImages[nextIndex]) {
            currentFrameIndex = nextIndex;
          }

          const imgToDraw = loadedImages[currentFrameIndex];
          if (imgToDraw) {
            renderFrame(imgToDraw);
          }
        }

        animationFrameId = requestAnimationFrame(loop);
      };

      animationFrameId = requestAnimationFrame(loop);
    };

    // Visibility Listener
    const handleVisibilityChange = () => {
      // If we became visible, restart timing
      if (!document.hidden) {
        lastFrameTime = performance.now();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Start loading process
    preloadFrames();

    return () => {
      isComponentMounted = false;
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-[-10] w-full h-full pointer-events-none opacity-[0.15] mix-blend-multiply select-none"
      style={{
        filter: 'blur(1.5px)',
        WebkitFilter: 'blur(1.5px)',
      }}
    />
  );
}
