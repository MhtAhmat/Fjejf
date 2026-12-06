import React from 'react';
import {Composition} from 'remotion';
import {Pub} from './Pub';
import {DUREE, FPS} from './theme';

export const Root: React.FC = () => (
  <>
    <Composition id="ErreursStory" component={Pub} durationInFrames={DUREE} fps={FPS} width={1080} height={1920} defaultProps={{format: 'story' as const}} />
    <Composition id="ErreursFeed" component={Pub} durationInFrames={DUREE} fps={FPS} width={1080} height={1350} defaultProps={{format: 'feed' as const}} />
  </>
);
