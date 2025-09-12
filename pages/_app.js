import '@/styles/globals.css';
import { Courier_Prime, Press_Start_2P } from 'next/font/google';

const courierPrime = Courier_Prime({
  subsets: ['latin'],
  weight: ['400', '700'], // pick weights you need
});

const pressStart = Press_Start_2P({
  subsets: ['latin'],
  weight: '400', // Press Start 2P only comes in 400
});

export default function MyApp({ Component, pageProps }) {
  return (
    <section className={`${courierPrime.className} ${pressStart.variable}`}>
      <Component {...pageProps} />
    </section>
  );
}
