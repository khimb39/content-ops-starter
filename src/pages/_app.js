import React from 'react';
import '../css/main.css';

export default function MyApp({ Component, pageProps }) {
    React.useEffect(() => {
        // Netlify Identity emails link to the home page, with the token in the hash
        const { hash, pathname } = window.location;
        if (/^#(confirmation|recovery)_token=/.test(hash) && !pathname.startsWith('/login')) {
            window.location.replace('/login/' + hash);
        }
    }, []);

    return <Component {...pageProps} />;
}
