export function Footer() {
  return (
    <footer className="bg-gray-900 text-white py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center">
          <h3 className="text-2xl font-bold mb-4">Eclipse Tracking</h3>
          <p className="text-gray-400 mb-6">
            Potenciando la productividad de equipos modernos
          </p>
          <div className="flex justify-center gap-6 text-sm text-gray-400">
            <a href="#" className="hover:text-white transition-colors">Términos</a>
            <a href="#" className="hover:text-white transition-colors">Privacidad</a>
            <a href="#" className="hover:text-white transition-colors">Contacto</a>
            <a href="#" className="hover:text-white transition-colors">Soporte</a>
          </div>
          <p className="text-gray-500 text-sm mt-8">
            © 2024 Eclipse Tracking. Todos los derechos reservados.
          </p>
        </div>
      </div>
    </footer>
  )
}