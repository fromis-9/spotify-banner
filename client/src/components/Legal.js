import React from 'react';
import './Legal.css';
import { PrivacyDetails } from './Privacy';

function Legal() {
  return (
    <div className="legal-page">
      <div className="legal-content">
        <a className="back-button" href="/">← back to site</a>
        <h1>legal & disclaimer</h1>
        
        <section>
          <h2>disclaimer</h2>
          <p>
            spotifybanner.com is an independent tool and is not affiliated with, endorsed by, 
            or connected to spotify ab or any of its subsidiaries. spotify is a trademark of spotify ab.
          </p>
        </section>

        <section>
          <h2>copyright</h2>
          <p>
            all artist images, banners, and related content extracted by this tool remain the 
            property of their respective artists, labels, and copyright holders. this tool is 
            intended for personal and educational use only.
          </p>
        </section>

        <section>
          <h2>privacy</h2>
          <PrivacyDetails />
        </section>

        <section>
          <h2>liability</h2>
          <p>
            this tool is provided "as is" without any warranties. use at your own risk. 
            we are not responsible for any misuse of extracted content or any issues 
            arising from the use of this service.
          </p>
        </section>

        <section>
          <h2>image permissions</h2>
          <p>Check with the photographer, artist, or label before publishing artwork.
            If you hold rights to an image and want to report it, email <a href="mailto:me@c-o.dev">me@c-o.dev</a> with the source link and the image concerned.</p>
        </section>
      </div>
    </div>
  );
}

export default Legal; 