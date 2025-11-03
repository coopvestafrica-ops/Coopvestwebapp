import React from 'react';
import Head from 'next/head';
import '../public/css/custom.css';

function MyApp({ Component, pageProps }) {
  return (
    <>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Coopvest</title>
      </Head>
      <Component {...pageProps} />
    </>
  );
}

export default MyApp;