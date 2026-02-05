import React, { useState, useRef, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { GoogleGenAI } from "@google/genai";

// Initialize Gemini API
// Ensure the API key is available. If deploying to Netlify, set API_KEY in Environment Variables.
const apiKey = process.env.API_KEY;
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

// Color configurations for Indonesian Documents
const COLORS = [
  { id: "red", name: "Merah", hex: "#DB1514", desc: "Tahun Ganjil / Dokumen Umum" },
  { id: "blue", name: "Biru", hex: "#0090FF", desc: "Tahun Genap / Buku Nikah" },
  { id: "white", name: "Putih", hex: "#FFFFFF", desc: "Visa / Dokumen Lainnya" },
];

function App() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState(COLORS[0]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Convert file to Base64
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setSelectedImage(event.target?.result as string);
        setGeneratedImage(null); // Reset previous result
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setSelectedImage(event.target?.result as string);
        setGeneratedImage(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const generatePasFoto = async () => {
    if (!ai) {
        setError("API Key tidak ditemukan. Mohon set Environment Variable API_KEY di Netlify.");
        return;
    }
    if (!selectedImage) return;

    setIsLoading(true);
    setError(null);

    try {
      // Remove header from base64 string
      const base64Data = selectedImage.split(",")[1];
      const mimeType = selectedImage.split(";")[0].split(":")[1];

      const prompt = `
        Edit this image to create a professional identification photo (Passport/ID style).
        1. Remove the current background completely.
        2. Replace the background with a solid, flat color: ${selectedColor.name} (Hex Code: ${selectedColor.hex}).
        3. Ensure the lighting on the subject matches the new background naturally.
        4. Center the subject.
        5. Ensure high resolution and sharp facial features.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-image",
        contents: {
          parts: [
            {
              inlineData: {
                data: base64Data,
                mimeType: mimeType,
              },
            },
            {
              text: prompt,
            },
          ],
        },
        config: {
          imageConfig: {
            aspectRatio: "3:4", // Standard ID photo ratio
          },
        },
      });

      // Extract image from response
      let foundImage = false;
      if (response.candidates && response.candidates[0].content.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData) {
            const imgUrl = `data:image/png;base64,${part.inlineData.data}`;
            setGeneratedImage(imgUrl);
            foundImage = true;
            break;
          }
        }
      }

      if (!foundImage) {
        throw new Error("No image was generated. Please try again with a different photo.");
      }

    } catch (err: any) {
      console.error(err);
      setError(err.message || "Terjadi kesalahan saat memproses foto.");
    } finally {
      setIsLoading(false);
    }
  };

  const downloadImage = () => {
    if (generatedImage) {
      const link = document.createElement("a");
      link.href = generatedImage;
      link.download = `pasfoto-${selectedColor.id}-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const reset = () => {
    setSelectedImage(null);
    setGeneratedImage(null);
    setError(null);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-lg">
              P
            </div>
            <span className="font-bold text-xl text-gray-900">Pasfoto.id <span className="text-xs font-normal text-gray-500 ml-1">Clone</span></span>
          </div>
          <nav className="hidden md:flex gap-6 text-sm font-medium text-gray-600">
            <a href="#" className="hover:text-blue-600 transition">Beranda</a>
            <a href="#" className="hover:text-blue-600 transition">Cara Pakai</a>
            <a href="#" className="hover:text-blue-600 transition">Harga</a>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow bg-white">
        <div className="max-w-5xl mx-auto px-4 py-12">
          
          {/* Hero Text */}
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4 tracking-tight">
              Buat Pas Foto Online <br />
              <span className="text-blue-600">Dalam Hitungan Detik</span>
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Ubah latar belakang foto Anda secara otomatis dengan AI. 
              Sempurna untuk KTP, Ijazah, Visa, dan Buku Nikah.
            </p>
          </div>

          {/* Editor Area */}
          <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
            
            {!selectedImage ? (
              // Upload State
              <div 
                className="p-12 md:p-20 text-center border-b-2 border-dashed border-gray-100 hover:bg-blue-50/50 transition cursor-pointer group"
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onClick={() => document.getElementById('fileInput')?.click()}
              >
                <input 
                  type="file" 
                  id="fileInput" 
                  className="hidden" 
                  accept="image/*"
                  onChange={handleImageUpload}
                />
                <div className="w-20 h-20 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition duration-300">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Upload Foto Selfie</h3>
                <p className="text-gray-500 mb-6">atau drag & drop foto Anda di sini</p>
                <button className="bg-blue-600 text-white px-8 py-3 rounded-full font-semibold hover:bg-blue-700 transition shadow-lg shadow-blue-600/20">
                  Pilih Foto
                </button>
                <p className="mt-4 text-xs text-gray-400">Format: JPG, PNG. Max: 10MB</p>
              </div>
            ) : (
              // Editing State
              <div className="flex flex-col md:flex-row min-h-[600px]">
                
                {/* Left: Preview Area */}
                <div className="flex-1 bg-gray-50 p-8 flex flex-col items-center justify-center relative checkerboard">
                  <div className="relative w-full max-w-sm aspect-[3/4] shadow-2xl rounded-lg overflow-hidden bg-white">
                    {isLoading ? (
                      <div className="absolute inset-0 z-20 bg-white/90 backdrop-blur-sm flex flex-col items-center justify-center">
                        <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-4"></div>
                        <p className="text-blue-900 font-medium animate-pulse">Sedang memproses...</p>
                        <p className="text-blue-600 text-xs mt-1">Mengganti background & cropping</p>
                      </div>
                    ) : null}

                    {generatedImage ? (
                      <img src={generatedImage} alt="Generated" className="w-full h-full object-cover" />
                    ) : (
                      <img src={selectedImage} alt="Original" className="w-full h-full object-cover" />
                    )}
                  </div>

                  {error && (
                    <div className="absolute bottom-8 left-8 right-8 bg-red-100 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm text-center">
                      {error}
                    </div>
                  )}
                </div>

                {/* Right: Controls */}
                <div className="w-full md:w-96 bg-white p-8 border-l border-gray-100 flex flex-col z-10">
                  <div className="mb-8">
                    <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 text-xs flex items-center justify-center">1</span>
                      Pilih Warna Background
                    </h3>
                    <div className="space-y-3">
                      {COLORS.map((color) => (
                        <button
                          key={color.id}
                          onClick={() => setSelectedColor(color)}
                          className={`w-full flex items-center p-3 rounded-xl border transition-all ${
                            selectedColor.id === color.id 
                            ? "border-blue-600 bg-blue-50 ring-1 ring-blue-600" 
                            : "border-gray-200 hover:border-gray-300"
                          }`}
                        >
                          <div 
                            className="w-10 h-10 rounded-full shadow-inner mr-4 border border-gray-100"
                            style={{ backgroundColor: color.hex }}
                          />
                          <div className="text-left">
                            <p className="font-semibold text-gray-900">{color.name}</p>
                            <p className="text-xs text-gray-500">{color.desc}</p>
                          </div>
                          {selectedColor.id === color.id && (
                            <div className="ml-auto text-blue-600">
                              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mb-8">
                     <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 text-xs flex items-center justify-center">2</span>
                      Ukuran
                    </h3>
                     <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 text-center">
                        <span className="font-semibold text-gray-700">Rasio Portrait (3:4)</span>
                        <p className="text-xs text-gray-400 mt-1">Standar Pas Foto</p>
                     </div>
                  </div>

                  <div className="mt-auto space-y-3">
                    {!generatedImage ? (
                      <button 
                        onClick={generatePasFoto}
                        disabled={isLoading}
                        className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold text-lg shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                      >
                         {isLoading ? "Memproses..." : "Buat Pas Foto"}
                         {!isLoading && <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.707l-3-3a1 1 0 00-1.414 0l-3 3a1 1 0 001.414 1.414L9 9.414V13a1 1 0 102 0V9.414l1.293 1.293a1 1 0 001.414-1.414z" clipRule="evenodd" /></svg>}
                      </button>
                    ) : (
                      <>
                        <button 
                          onClick={downloadImage}
                          className="w-full bg-green-600 text-white py-4 rounded-xl font-bold text-lg shadow-lg shadow-green-600/20 hover:bg-green-700 transition flex items-center justify-center gap-2"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                          Download HD
                        </button>
                        <button 
                          onClick={() => setGeneratedImage(null)}
                          className="w-full bg-white text-gray-700 border border-gray-300 py-3 rounded-xl font-semibold hover:bg-gray-50 transition"
                        >
                          Edit Ulang
                        </button>
                      </>
                    )}
                    
                    <button 
                      onClick={reset}
                      className="w-full text-gray-400 text-sm hover:text-red-500 py-2 transition"
                    >
                      Hapus & Mulai Dari Awal
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          {/* Features Grid */}
          <div className="grid md:grid-cols-3 gap-8 mt-16">
            <FeatureCard 
              icon={<svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>}
              title="Proses Cepat"
              desc="Hanya butuh beberapa detik untuk menghapus background dan menggantinya."
            />
            <FeatureCard 
              icon={<svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
              title="Kualitas Studio"
              desc="Hasil foto tajam dengan pencahayaan yang disesuaikan oleh AI."
            />
            <FeatureCard 
              icon={<svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>}
              title="Privasi Aman"
              desc="Foto diproses secara otomatis dan tidak disimpan secara permanen."
            />
          </div>

        </div>
      </main>

      <footer className="bg-gray-50 border-t border-gray-200 py-12">
        <div className="max-w-5xl mx-auto px-4 text-center text-gray-500 text-sm">
          <p>&copy; {new Date().getFullYear()} Pasfoto.id Clone. Powered by Google Gemini AI.</p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
      <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center mb-4">
        {icon}
      </div>
      <h3 className="font-bold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
    </div>
  )
}

const root = createRoot(document.getElementById("root")!);
root.render(<App />);