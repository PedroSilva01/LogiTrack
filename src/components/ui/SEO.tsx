import { type ReactNode } from 'react';
import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { siteConfig } from '../../../seo.config';
export const SEO = ({
  title = '',
  description = '',
  image = '',
  article = false,
  pathname = ''
}) => {
  const { pathname: path } = useLocation();
  const seo = {
    title: title ? `${title} | ${siteConfig.title}` : siteConfig.title,
    description: description || siteConfig.description,
    image: image || siteConfig.image,
    url: `${siteConfig.url}${pathname || path}`,
    type: article ? 'article' : siteConfig.type,
  };

  return (
    <Helmet
      title={seo.title}
      htmlAttributes={{
        lang: 'pt-BR',
        itemScope: true,
        itemType: 'http://schema.org/WebPage',
      }}
    >
      <meta name="description" content={seo.description} />
      <meta name="image" content={seo.image} />
      
      {/* Open Graph / Facebook */}
      <meta property="og:url" content={seo.url} />
      <meta property="og:type" content={seo.type} />
      <meta property="og:title" content={seo.title} />
      <meta property="og:description" content={seo.description} />
      <meta property="og:image" content={seo.image} />
      <meta property="og:site_name" content={siteConfig.title} />
      <meta property="og:locale" content={siteConfig.locale} />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:creator" content={siteConfig.twitter} />
      <meta name="twitter:title" content={seo.title} />
      <meta name="twitter:description" content={seo.description} />
      <meta name="twitter:image" content={seo.image} />

      {/* Canonical URL */}
      <link rel="canonical" href={seo.url} />

      {/* Keywords */}
      <meta name="keywords" content={siteConfig.keywords.join(', ')} />
      
      {/* Theme Color */}
      <meta name="theme-color" content={siteConfig.themeColor} />
      <meta name="msapplication-TileColor" content={siteConfig.themeColor} />
      <meta name="msapplication-navbutton-color" content={siteConfig.themeColor} />
      <meta name="apple-mobile-web-app-status-bar-style" content={siteConfig.themeColor} />

      {/* PWA */}
      <link rel="manifest" href="/site.webmanifest" />
      <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
      
      {/* Preconnect to important domains */}
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link rel="preconnect" href="https://fonts.gstatic.com" />
      
      {/* Preload critical resources */}
      <link rel="preload" href="/fonts/Inter.var.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      
      {/* Structured Data */}
      <script type="application/ld+json">
        {JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: siteConfig.title,
          url: siteConfig.url,
          logo: `${siteConfig.url}/logo.png`,
          sameAs: [
            `https://twitter.com/${siteConfig.twitter}`,
            'https://www.linkedin.com/company/fontenele-suprimentos',
            'https://www.instagram.com/fontenelesuprimentos'
          ]
        })}
      </script>
    </Helmet>
  );
};

export default SEO;
