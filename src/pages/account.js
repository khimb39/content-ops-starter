import React from 'react';
import Head from 'next/head';
import { getUser, logout } from '@netlify/identity';
import { allContent } from '../utils/local-content';
import { getBaseLayoutComponent } from '../utils/base-layout';

export default function AccountPage({ site, email }) {
    const BaseLayout = getBaseLayoutComponent(null, site.baseLayout);

    async function handleLogout() {
        await logout();
        window.location.assign('/');
    }

    return (
        <BaseLayout page={{}} site={site}>
            <Head>
                <title>Your account</title>
                <meta name="viewport" content="width=device-width, initial-scale=1" />
                {site.favicon && <link rel="icon" href={site.favicon} />}
            </Head>
            <main id="main" className="sb-layout bg-light-fg-dark px-4 py-28">
                <div className="mx-auto max-w-md">
                    <h1 className="h2 mb-8">Your account</h1>
                    <p className="mb-8 break-words">Logged in as {email}</p>
                    <button type="button" className="sb-component-button sb-component-button-secondary px-5 py-4" onClick={handleLogout}>
                        Log out
                    </button>
                </div>
            </main>
        </BaseLayout>
    );
}

export async function getServerSideProps() {
    const user = await getUser();
    if (!user) return { redirect: { destination: '/login/?denied', permanent: false } };
    return { props: { ...allContent().props, email: user.email ?? '' } };
}
