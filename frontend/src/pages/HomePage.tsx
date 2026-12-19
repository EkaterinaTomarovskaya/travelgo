
import Header from '../components/Header'
import Hero from '../components/Hero'
import SearchPanel from '../components/SearchPanel'
import DestinationsSection from '../components/DestinationsSection'
import HowItWorks from '../components/HowItWorks'
import Footer from '../components/Footer'

function HomePage() {
  return (
    <div id="top" className="min-h-screen overflow-hidden bg-[#f6f3e9]">
      <Header />

      <main>
        <Hero />
        <SearchPanel />
        <DestinationsSection />
        <HowItWorks />
      </main>

      <Footer />
    </div>
  )
}

export default HomePage
