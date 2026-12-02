import { useNavigate } from 'react-router';
import { useRef, useState } from 'react';
import { X } from 'lucide-react';
import welcomeImg from 'figma:asset/f6c240a6ae1c2bcc591c1638da9e9ebb82ddcccc.png';
import { speak } from '../utils/speech';

export function Welcome() {
  const navigate = useNavigate();
  const hasEntered = useRef(false);
  const [showAbout, setShowAbout] = useState(false);

  const handleEnter = () => {
    if (hasEntered.current) {
      return;
    }

    hasEntered.current = true;
    speak('Bem-vindo ao Viver é Lembrar! Vamos começar configurando o aplicativo para você.');
    setTimeout(() => {
      navigate('/setup');
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl overflow-hidden">
        {/* Phone Notch */}
        <div className="bg-black h-8 rounded-b-3xl mx-auto w-40"></div>
        
        <div className="p-8 text-center">
          {/* Header */}
          <h1 className="text-4xl text-blue-400 mb-2">Viver é Lembrar</h1>
          <p className="text-gray-600 mb-2">Cuidando das memórias com carinho</p>
          <p className="text-sm text-gray-500 italic mb-8">
            "Sua memória pode partir, mas sempre estaremos aqui para lembrá-los."
          </p>
          
          {/* Main Image */}
          <div className="mb-8">
            <img 
              src={welcomeImg} 
              alt="Cuidador e pessoa idosa"
              className="w-full h-auto"
            />
          </div>
          
          {/* Button */}
          <button 
            onClick={handleEnter}
            className="w-full bg-blue-400 text-white py-4 rounded-full text-xl mb-4 hover:bg-blue-500 transition-colors"
          >
            Entrar
          </button>
          
          {/* Bottom Decoration */}
          <div className="mt-12">
            <div className="h-32 bg-gradient-to-t from-yellow-100 to-transparent rounded-2xl"></div>
          </div>
        </div>
        
        {/* Footer */}
        <div className="px-8 pb-4">
          <button
            type="button"
            onClick={() => setShowAbout(true)}
            className="text-gray-500 text-sm underline underline-offset-4 hover:text-blue-500 transition-colors"
          >
            Sobre o App
          </button>
        </div>
      </div>

      {showAbout && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="presentation"
          onClick={() => setShowAbout(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="about-title"
            className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowAbout(false)}
              aria-label="Fechar informações sobre o aplicativo"
              className="absolute right-4 top-4 rounded-full p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors"
            >
              <X className="h-6 w-6" />
            </button>

            <div className="pr-10">
              <h2 id="about-title" className="text-3xl text-blue-500">
                Viver é Lembrar
              </h2>
              <p className="mt-1 text-sm font-medium text-gray-500">Versão 1.0</p>
            </div>

            <blockquote className="my-6 rounded-2xl bg-blue-50 p-4 text-center italic text-blue-800">
              “Sua memória pode partir, mas sempre estaremos aqui para lembrá-los.”
            </blockquote>

            <div className="space-y-5 text-gray-700">
              <p className="leading-relaxed">
                O Viver é Lembrar foi criado para apoiar pessoas com dificuldades de memória e seus
                familiares no dia a dia. Com uma interface simples e acolhedora, o aplicativo ajuda
                a manter vivas as histórias importantes e a trazer mais segurança para a rotina.
              </p>

              <section>
                <h3 className="mb-3 text-lg font-medium text-gray-900">Principais recursos</h3>
                <ul className="list-disc space-y-2 pl-5 leading-relaxed">
                  <li>Guarde e revisite memórias especiais com fotos e áudios.</li>
                  <li>Acesse rapidamente os contatos da família e cuidadores.</li>
                  <li>Conte com apoio prático para a rotina e localização.</li>
                </ul>
              </section>

              <p className="rounded-2xl bg-purple-50 p-4 leading-relaxed">
                <strong className="text-purple-800">Privacidade:</strong> Suas lembranças pertencem
                a você. O aplicativo foi pensado para manter os registros organizados de forma
                simples e segura.
              </p>

              <div className="border-t border-gray-200 pt-5 text-sm">
                <p>
                  <strong>Desenvolvido por:</strong> Ruthan Raniê Gomes dos Santos
                </p>
                <p className="mt-2">
                  <strong>Contato:</strong>{' '}
                  <a
                    href="mailto:ruthan@outlook.com.br"
                    className="text-blue-600 underline underline-offset-2 hover:text-blue-700"
                  >
                    ruthan@outlook.com.br
                  </a>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowAbout(false)}
              className="mt-6 w-full rounded-full bg-blue-500 py-3 text-lg text-white transition-colors hover:bg-blue-600"
            >
              Fechar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
