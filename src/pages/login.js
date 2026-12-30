import React from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { getUser, handleAuthCallback, login, refreshSession, requestPasswordRecovery, signup, updateUser } from '@netlify/identity';
import { allContent } from '../utils/local-content';
import { getBaseLayoutComponent } from '../utils/base-layout';
import { Link } from '../components/atoms';
import SubmitButtonFormControl from '../components/blocks/FormBlock/SubmitButtonFormControl';

const TITLES = { login: 'Log in', signup: 'Sign up', forgot: 'Reset your password', reset: 'Choose a new password' };

// Full page load, so the server receives the new session cookie
const goToAccount = () => window.location.assign('/account/');

async function restoreSession() {
    if (window.location.hash) {
        const result = await handleAuthCallback();
        if (result?.type === 'recovery') return 'reset';
        if (result?.user) return 'account';
    }
    // ?denied means the server just refused this session: only a renewed one is worth retrying, or we would loop
    const denied = new URLSearchParams(window.location.search).has('denied');
    if ((await refreshSession()) || (!denied && (await getUser()))) return 'account';
}

export default function LoginPage({ site }) {
    const { query } = useRouter();
    const [isReset, setIsReset] = React.useState(false);
    const [isBusy, setIsBusy] = React.useState(false);
    const [message, setMessage] = React.useState('');
    const mode = isReset ? 'reset' : ['signup', 'forgot'].includes(query.mode) ? query.mode : 'login';
    const BaseLayout = getBaseLayoutComponent(null, site.baseLayout);

    React.useEffect(() => {
        restoreSession()
            .then((next) => {
                if (next === 'account') goToAccount();
                if (next === 'reset') setIsReset(true);
            })
            .catch((error) => setMessage(error.message));
    }, []);

    React.useEffect(() => setMessage(''), [query.mode]);

    async function handleSubmit(event) {
        event.preventDefault();
        const { email, password } = Object.fromEntries(new FormData(event.currentTarget));
        setIsBusy(true);
        setMessage('');
        try {
            if (mode === 'forgot') {
                await requestPasswordRecovery(email).catch((error) => {
                    // Do not reveal which addresses have an account
                    if (error.cause?.status !== 404) throw error;
                });
                setMessage('If this address has an account, we sent it a reset link.');
                return;
            }
            if (mode === 'login') await login(email, password);
            if (mode === 'signup') await signup(email, password);
            if (mode === 'reset') await updateUser({ password });
            // No session after signup until the address is confirmed
            if (await getUser()) goToAccount();
            else setMessage('Check your email to confirm your account.');
        } catch (error) {
            setMessage(error.message);
        } finally {
            setIsBusy(false);
        }
    }

    return (
        <BaseLayout page={{}} site={site}>
            <Head>
                <title>{TITLES[mode]}</title>
                <meta name="viewport" content="width=device-width, initial-scale=1" />
                {site.favicon && <link rel="icon" href={site.favicon} />}
            </Head>
            <main id="main" className="sb-layout bg-light-fg-dark px-4 py-28">
                <div className="mx-auto max-w-md">
                    <h1 className="h2 mb-8">{TITLES[mode]}</h1>
                    {/* method="post" keeps the password out of the URL if JavaScript has not loaded */}
                    <form method="post" onSubmit={handleSubmit}>
                        {mode !== 'reset' && <Field label="Email" name="email" type="email" autoComplete="email" />}
                        {mode !== 'forgot' && (
                            <Field
                                label="Password"
                                name="password"
                                type="password"
                                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                                minLength={mode === 'login' ? undefined : 8}
                            />
                        )}
                        <p role="status" className="mb-6">
                            {message}
                        </p>
                        <fieldset disabled={isBusy}>
                            <SubmitButtonFormControl label={TITLES[mode]} className="px-5 py-4" />
                        </fieldset>
                    </form>
                    <p className="mt-8 flex gap-6 underline">
                        {mode === 'login' ? (
                            <>
                                <Link href="/login/?mode=signup">Create an account</Link>
                                <Link href="/login/?mode=forgot">Forgot password?</Link>
                            </>
                        ) : (
                            mode !== 'reset' && <Link href="/login/">Back to log in</Link>
                        )}
                    </p>
                </div>
            </main>
        </BaseLayout>
    );
}

function Field({ label, name, ...input }) {
    return (
        <div className="mb-6">
            <label htmlFor={name}>{label}</label>
            <input id={name} name={name} required className="sb-input bg-transparent border-b border-current w-full py-2" {...input} />
        </div>
    );
}

export function getStaticProps() {
    return { props: allContent().props };
}
