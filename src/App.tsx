import { useState, useEffect, useRef, useCallback } from "react";
import "./App.css";

interface Slide {
  img: string;
  text: string;
}

type Step = "proposal" | "slides" | "poem" | "end";

const slides: Slide[] = [
  { img: "/images/1.png", text: "You light up my world every single day 💕" },
  { img: "/images/2.png", text: "Your smile is my favorite memory 😊" },
  { img: "/images/3.png", text: "Together we create pure magic ✨" },
  { img: "/images/4.png", text: "Every moment with you feels precious ⏳❤️" },
  { img: "/images/5.png", text: "You're my heart's forever home 🏡" },
  { img: "/images/6.png", text: "Grateful for our love every day 🙏" },
];

const poem = `How do I love thee? Let me count the ways...
(Add your own lines for her here 💌)`;

function App() {
  const [step, setStep] = useState<Step>("proposal");
  const [slideIndex, setSlideIndex] = useState(0);
  const [noPos, setNoPos] = useState({ x: 0, y: 0 });

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [musicStarted, setMusicStarted] = useState(false);

  // Start music only after user interaction
  useEffect(() => {
    const handleClick = async () => {
      if (!audioRef.current || musicStarted) return;
      try {
        await audioRef.current.play();
        setMusicStarted(true);
      } catch (e) {
        console.warn("Audio blocked", e);
      }
      window.removeEventListener("click", handleClick);
    };

    window.addEventListener("click", handleClick);
    return () => window.removeEventListener("click", handleClick);
  }, [musicStarted]);

  // No button escape logic (ALWAYS WORKS)
  const handleNoHover = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const padding = 40;

      const maxX = window.innerWidth - rect.width - padding;
      const maxY = window.innerHeight - rect.height - padding;

      const randomX = Math.random() * maxX;
      const randomY = Math.random() * maxY;

      setNoPos({
        x: randomX - rect.left,
        y: randomY - rect.top,
      });
    },
    [],
  );

  const handleYes = () => {
    setStep("slides");
    setSlideIndex(0);
  };

  const nextSlide = () => {
    setSlideIndex((prev) => {
      if (prev < slides.length - 1) return prev + 1;
      setStep("poem");
      return prev;
    });
  };

  const prevSlide = () => {
    setSlideIndex((prev) => (prev > 0 ? prev - 1 : prev));
  };

  const goHome = () => {
    setStep("proposal");
    setSlideIndex(0);
    setNoPos({ x: 0, y: 0 });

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
              onMouseMove={handleNoHover}>
              No 😢
            </button>
          </div>
        </div>
      )}

      {step === "slides" && (
        <div className="slideshow">
          <img src={slides[slideIndex].img} alt="" />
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
          <button onClick={() => setStep("end")}>Final Surprise 🎉</button>
        </div>
      )}

      {step === "end" && (
        <div className="end">
          <button className="close-icon" onClick={goHome}>
            ✕
          </button>
          <h1>Happy Valentine&apos;s Day, My Love! ❤️</h1>
          <img src="/images/final.jpg" alt="" />
          <p>Forever yours 💑</p>
        </div>
      )}
    </div>
  );
}

export default App;
