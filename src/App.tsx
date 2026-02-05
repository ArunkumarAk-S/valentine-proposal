import { useState, useEffect, useRef, useCallback } from "react";
import "./App.css";

interface Slide {
  img: string;
  text: string;
}

type Step = "proposal" | "slides" | "poem" | "end";

const slides: Slide[] = [
  {
    img: "/images/1.png",
    text: "You light up my world every single day 💕",
  },
  { img: "/images/2.png", text: "Your smile is my favorite memory 😊" },
  { img: "/images/3.png", text: "Together we create pure magic ✨" },
  {
    img: "/images/4.png",
    text: "Every moment with you feels precious ⏳❤️",
  },
  { img: "/images/5.png", text: "You're my heart's forever home 🏡" },
  { img: "/images/6.png", text: "Grateful for our love every day 🙏" },
];

const poem = `How do I love thee? Let me count the ways...
(Add your own lines for her here 💌)`;

function App() {
  const [step, setStep] = useState<Step>("proposal");
  const [slideIndex, setSlideIndex] = useState(0);
  const [noPos, setNoPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [noDisabled, setNoDisabled] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [musicStarted, setMusicStarted] = useState(false);

  // Prepare audio once
  // useEffect(() => {
  //   audioRef.current = new Audio("/music/love-song.mp3"); // put .mp3 in public/music/
  //   audioRef.current.loop = true;
  // }, []);

  // // Control background music when entering/leaving slides
  // useEffect(() => {
  //   const run = async () => {
  //     if (!audioRef.current) return;
  //     if (step === "slides") {
  //       try {
  //         // allowed after user click in most browsers [web:44][web:41]
  //         await audioRef.current.play();
  //       } catch (err) {
  //         console.warn("Autoplay blocked, user may need to interact.", err);
  //       }
  //     } else {
  //       audioRef.current.pause();
  //       audioRef.current.currentTime = 0;
  //     }
  //   };
  //   run();
  // }, [step]);

  useEffect(() => {
    const startMusicOnce = async () => {
      if (musicStarted || !audioRef.current) return;
      try {
        await audioRef.current.play();
        setMusicStarted(true);
      } catch (err) {
        console.warn("Audio blocked:", err);
      }
    };

    const handleUserInteraction = () => {
      startMusicOnce();
      window.removeEventListener("click", handleUserInteraction);
    };

    window.addEventListener("click", handleUserInteraction);

    return () => {
      window.removeEventListener("click", handleUserInteraction);
    };
  }, [musicStarted]);

  // No button jumps away on first hover and then is disabled
  const handleNoHover = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      if (noDisabled) return;

      const rect = e.currentTarget.getBoundingClientRect();
      const maxX = window.innerWidth - rect.width - 40;
      const maxY = window.innerHeight - rect.height - 40;

      const randomX = Math.random() * maxX;
      const randomY = Math.random() * maxY;

      // Move relative using translate()
      setNoPos({
        x: randomX - rect.left,
        y: randomY - rect.top,
      });

      setNoDisabled(true); // after first move, cannot click
    },
    [noDisabled],
  );

  const handleYes = () => {
    setStep("slides");
    setSlideIndex(0);
  };

  const nextSlide = () => {
    setSlideIndex((prev) => {
      if (prev < slides.length - 1) return prev + 1;
      // last slide -> go to poem
      setStep("poem");
      return prev;
    });
  };

  const prevSlide = () => {
    setSlideIndex((prev) => {
      if (prev > 0) return prev - 1;
      return prev;
    });
  };

  const goToEnd = () => setStep("end");

  const goHome = () => {
    // reset visual state
    setStep("proposal");
    setSlideIndex(0);
    setNoPos({ x: 0, y: 0 });
    setNoDisabled(false);

    // stop song
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setMusicStarted(false);
  };

  return (
    <div className="app">
      <audio ref={audioRef} src="/music/love-song.mp3" loop />
      {step === "proposal" && (
        <div className="proposal">
          <h1>Will you be my Valentine? 💖</h1>
          <div className="buttons-row">
            <button className="yes-btn" onClick={handleYes}>
              Yes 😍
            </button>
            <button
              className="no-btn"
              style={{ transform: `translate(${noPos.x}px, ${noPos.y}px)` }}
              onMouseEnter={handleNoHover}
              disabled={noDisabled}>
              No 😢
            </button>
          </div>
        </div>
      )}

      {step === "slides" && (
        <div className="slideshow">
          <img src={slides[slideIndex].img} alt={`Slide ${slideIndex + 1}`} />
          <p>{slides[slideIndex].text}</p>

          <div
            className="slide-buttons"
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 3,
            }}>
            <button onClick={prevSlide} disabled={slideIndex === 0}>
              ← Prev
            </button>

            <button onClick={nextSlide}>
              {slideIndex < slides.length - 1 ? "Next →" : "Read My Poem 💌"}
            </button>
          </div>
        </div>
      )}

      {step === "poem" && (
        <div className="poem-section">
          <h2>A Poem For You</h2>
          <pre className="poem">{poem}</pre>
          <button onClick={goToEnd}>Final Surprise 🎉</button>
        </div>
      )}

      {step === "end" && (
        <div className="end">
          <button className="close-icon" onClick={goHome}>
            ✕
          </button>
          <h1>Happy Valentine&apos;s Day, My Love! ❤️</h1>
          <img src="/images/final.jpg" alt="Happy Valentine's Day" />
          <p>Forever yours 💑</p>
        </div>
      )}
    </div>
  );
}

export default App;
