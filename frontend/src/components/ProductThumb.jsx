import { useState } from 'react';

// image_url historically stores an emoji glyph (e.g. "🎧"). This component
// also supports a real image URL: if the value looks like a URL, it renders
// an <img>; otherwise (or if the image fails to load) it falls back to
// rendering the value as text/emoji, so old data keeps working unchanged.
const isImageUrl = (value) =>
    typeof value === 'string' && /^(https?:)?\/\//i.test(value.trim());

const ProductThumb = ({ src, fallbackFontSize = 32, imgStyle = {}, containerStyle = {} }) => {
    const [failed, setFailed] = useState(false);

    if (src && isImageUrl(src) && !failed) {
        return (
            <img
                src={src}
                alt=""
                onError={() => setFailed(true)}
                style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    display: 'block',
                    ...imgStyle
                }}
            />
        );
    }

    return (
        <span style={{ fontSize: fallbackFontSize, lineHeight: 1, ...containerStyle }}>
            {src || '🎮'}
        </span>
    );
};

export default ProductThumb;
