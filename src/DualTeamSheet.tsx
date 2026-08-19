import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type {Player, TeamSheetData} from './team';

const displayFont = 'Impact, Haettenschweiler, "Arial Narrow Bold", "Arial Narrow", sans-serif';
const scriptFont = '"Segoe Script", "Brush Script MT", cursive';
const uiFont = 'Arial, Helvetica, sans-serif';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const reveal = (frame: number, from: number, length = 18) =>
  interpolate(frame, [from, from + length], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

const visiblePlayers = (players: Player[]) => players.filter((player) => player.name.trim());

const assetUrl = (path: string) => {
  if (/^(https?:|data:|blob:)/.test(path)) return path;
  return staticFile(path.replace(/^\/+/, ''));
};

const Texture = ({light = false}: {light?: boolean}) => (
  <Img
    src={staticFile('assets/crimson-stadium-texture.png')}
    style={{
      position: 'absolute',
      inset: 0,
      width: '100%',
      height: '100%',
      objectFit: 'cover',
      opacity: light ? 0.11 : 0.42,
      filter: light ? 'grayscale(1) contrast(1.25)' : 'saturate(1.2) contrast(1.08)',
      mixBlendMode: light ? 'multiply' : 'screen',
    }}
  />
);

const PosterHeading = ({children, color}: {children: React.ReactNode; color: string}) => (
  <div
    style={{
      color,
      fontFamily: scriptFont,
      fontWeight: 900,
      fontSize: 105,
      lineHeight: 0.92,
      letterSpacing: -3,
      transform: 'rotate(-2deg)',
      textShadow: '0 5px 0 rgba(0,0,0,.12)',
    }}
  >
    {children}
  </div>
);

const TeamPoster = ({
  players,
  teamName,
  teamColor,
  variant,
  frame,
  from,
  to,
  data,
}: {
  players: Player[];
  teamName: string;
  teamColor: string;
  variant: 'red' | 'white';
  frame: number;
  from: number;
  to: number;
  data: TeamSheetData;
}) => {
  const visible = visiblePlayers(players);
  const light = variant === 'white';
  const ink = light ? '#111114' : '#fffdf8';
  const contrast = light ? data.redTeamColor : data.whiteTeamColor;
  const localFrame = frame - from;
  const enter = reveal(frame, from, 17);
  const exit = interpolate(frame, [to - 14, to], [1, 0], clamp);
  const hero = visible.find((player) => player.photo)?.photo;
  const listSize = Math.max(42, Math.min(58, 680 / Math.max(visible.length, 1)));

  return (
    <AbsoluteFill
      style={{
        zIndex: 3,
        background: teamColor,
        color: ink,
        opacity: enter * exit,
        transform: `translateX(${(1 - enter) * 130}px)`,
        overflow: 'hidden',
      }}
    >
      <Texture light={light} />

      <div
        style={{
          position: 'absolute',
          inset: '-40px -190px -40px 58%',
          background: contrast,
          transform: `skewX(-13deg) translateX(${(1 - enter) * 180}px)`,
          opacity: light ? 0.98 : 1,
        }}
      />

      <div style={{position: 'absolute', top: 72, left: 70, right: 70, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'}}>
        <div>
          {data.announcementLabel && (
            <div style={{fontFamily: uiFont, fontWeight: 900, fontSize: 16, letterSpacing: 5, marginBottom: 16, opacity: 0.72}}>
              {data.announcementLabel.toUpperCase()}
            </div>
          )}
          {teamName && <PosterHeading color={ink}>{teamName}</PosterHeading>}
        </div>
        <div style={{textAlign: 'right', color: light ? '#fffdf8' : data.redTeamColor}}>
          {data.competition && <div style={{fontFamily: uiFont, fontWeight: 900, fontSize: 16, letterSpacing: 4}}>{data.competition.toUpperCase()}</div>}
          {data.fixtureLabel && <div style={{fontFamily: uiFont, fontWeight: 700, fontSize: 15, letterSpacing: 2, marginTop: 10, opacity: 0.65}}>{data.fixtureLabel.toUpperCase()}</div>}
        </div>
      </div>

      <div style={{position: 'absolute', left: 72, top: 355, width: hero ? 510 : 650}}>
        {visible.map((player, index) => {
          const rowIn = reveal(localFrame, 18 + index * 3.5, 11);
          return (
            <div
              key={`${player.number}-${player.name}-${index}`}
              style={{
                minHeight: listSize * 1.08,
                display: 'flex',
                alignItems: 'baseline',
                gap: 15,
                opacity: rowIn,
                transform: `translateX(${(1 - rowIn) * -44}px)`,
                whiteSpace: 'nowrap',
              }}
            >
              <span style={{width: 43, fontFamily: displayFont, fontSize: listSize * 0.46, opacity: 0.48}}>{String(player.number).padStart(2, '0')}</span>
              <span style={{minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', fontFamily: displayFont, fontSize: listSize, lineHeight: 0.98, letterSpacing: -0.8, textTransform: 'uppercase'}}>
                {player.name}
              </span>
              {player.captain && data.captainLabel && (
                <span style={{fontFamily: uiFont, fontWeight: 900, fontSize: 12, letterSpacing: 2, opacity: 0.72}}>{data.captainLabel}</span>
              )}
            </div>
          );
        })}
      </div>

      {hero ? (
        <Img
          src={assetUrl(hero)}
          style={{
            position: 'absolute',
            right: -55,
            bottom: -8,
            width: 590,
            height: 1510,
            objectFit: 'contain',
            objectPosition: 'bottom right',
            filter: 'drop-shadow(-22px 12px 24px rgba(0,0,0,.28))',
            transform: `translateX(${(1 - reveal(localFrame, 24, 22)) * 100}px)`,
          }}
        />
      ) : (
        <div
          style={{
            position: 'absolute',
            right: 36,
            bottom: 245,
            width: 300,
            color: light ? data.whiteTeamColor : data.redTeamColor,
            fontFamily: displayFont,
            fontSize: 138,
            lineHeight: 0.79,
            letterSpacing: -3,
            textAlign: 'right',
            textTransform: 'uppercase',
            opacity: 0.92,
            transform: `translateY(${Math.sin(localFrame / 18) * 10}px)`,
          }}
        >
          {(teamName || (light ? 'WHITE' : 'RED')).split(/\s+/).map((word) => <div key={word}>{word}</div>)}
        </div>
      )}

      {(data.lineupTitle || data.lineupKicker) && (
        <div style={{position: 'absolute', left: 72, bottom: data.substitutes.length ? 174 : 92, display: 'flex', alignItems: 'baseline', gap: 18}}>
          {data.lineupTitle && <span style={{fontFamily: displayFont, fontSize: 42, textTransform: 'uppercase'}}>{data.lineupTitle}</span>}
          {data.lineupKicker && <span style={{fontFamily: uiFont, fontWeight: 900, fontSize: 13, letterSpacing: 4, color: light ? data.redTeamColor : data.accent}}>{data.lineupKicker}</span>}
        </div>
      )}

      {data.substitutes.length > 0 && (
        <div style={{position: 'absolute', left: 72, right: 360, bottom: 62}}>
          {data.substitutesLabel && <div style={{fontFamily: displayFont, fontSize: 20, marginBottom: 8, opacity: 0.55}}>{data.substitutesLabel}</div>}
          <div style={{fontFamily: uiFont, fontWeight: 800, fontSize: 15, lineHeight: 1.45, letterSpacing: 0.5}}>{data.substitutes.join('  /  ')}</div>
        </div>
      )}

      <div style={{position: 'absolute', right: 62, top: '46%', color: light ? '#fff' : data.redTeamColor, fontFamily: displayFont, fontSize: 42, opacity: 0.7}}>
        {variant === 'red' ? '01' : '02'}
      </div>
    </AbsoluteFill>
  );
};

const Intro = ({data, frame}: {data: TeamSheetData; frame: number}) => {
  const {fps} = useVideoConfig();
  const titleIn = spring({frame, fps, config: {damping: 18, stiffness: 90}});
  const exit = interpolate(frame, [43, 58], [1, 0], clamp);

  return (
    <AbsoluteFill style={{zIndex: 5, background: data.redTeamColor, opacity: exit, overflow: 'hidden'}}>
      <Texture />
      <div style={{position: 'absolute', inset: '-30px -210px -30px 62%', background: data.whiteTeamColor, transform: `skewX(-13deg) translateX(${(1 - titleIn) * 180}px)`}} />
      <div style={{position: 'absolute', left: 72, top: 330, width: 760, transform: `translateY(${(1 - titleIn) * 90}px)`, opacity: titleIn}}>
        {data.introTitle && (
          <div style={{fontFamily: uiFont, fontWeight: 900, fontSize: 38, lineHeight: 1, letterSpacing: 9, color: '#fffdf8', textTransform: 'uppercase', marginBottom: 18}}>
            {data.introTitle}
          </div>
        )}
        {data.introTitleAccent && <div style={{fontFamily: displayFont, fontSize: 180, lineHeight: 0.82, color: '#fffdf8', letterSpacing: -4}}>{data.introTitleAccent.toUpperCase()}</div>}
        {data.teamName && <div style={{fontFamily: uiFont, fontWeight: 900, fontSize: 18, letterSpacing: 6, color: data.accent, marginTop: 36}}>{data.teamName.toUpperCase()}</div>}
      </div>
      <div style={{position: 'absolute', right: 58, bottom: 110, writingMode: 'vertical-rl', color: '#111114', fontFamily: displayFont, fontSize: 38, letterSpacing: 2}}>
        {data.redTeamName} / {data.whiteTeamName}
      </div>
    </AbsoluteFill>
  );
};

const Outro = ({data, frame}: {data: TeamSheetData; frame: number}) => {
  const enter = reveal(frame, 307, 18);
  return (
    <AbsoluteFill style={{zIndex: 6, background: data.secondary, opacity: enter, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: '0 50% 0 0', background: data.redTeamColor, transform: `translateY(${(1 - enter) * 120}px)`}} />
      <div style={{position: 'absolute', inset: '0 0 0 50%', background: data.whiteTeamColor, transform: `translateY(${(1 - enter) * -120}px)`}} />
      <Texture />
      <div style={{position: 'absolute', inset: 0, display: 'grid', placeItems: 'center'}}>
        <div style={{textAlign: 'center', transform: `scale(${0.92 + enter * 0.08})`}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 24, marginTop: 90}}>
            <span style={{width: 420, fontFamily: displayFont, fontSize: 104, lineHeight: 0.88, color: '#fff', textAlign: 'right'}}>{data.redTeamName}</span>
            {data.versusLabel && <span style={{fontFamily: displayFont, fontSize: 42, color: data.accent}}>{data.versusLabel}</span>}
            <span style={{width: 420, fontFamily: displayFont, fontSize: 104, lineHeight: 0.88, color: '#111114', textAlign: 'left'}}>{data.whiteTeamName}</span>
          </div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 58, top: 735, width: 420, color: '#fff', fontFamily: uiFont, fontWeight: 900, fontSize: 38, lineHeight: 1, letterSpacing: 7, textAlign: 'right', textTransform: 'uppercase'}}>
        {data.fixtureLabel || data.introTitle}
      </div>
    </AbsoluteFill>
  );
};

export const DualTeamSheet: React.FC<TeamSheetData> = (data) => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{background: data.secondary, color: '#fff', overflow: 'hidden'}}>
      <Intro data={data} frame={frame} />
      <TeamPoster players={data.redPlayers} teamName={data.redTeamName} teamColor={data.redTeamColor} variant="red" frame={frame} from={50} to={186} data={data} />
      <TeamPoster players={data.whitePlayers} teamName={data.whiteTeamName} teamColor={data.whiteTeamColor} variant="white" frame={frame} from={176} to={315} data={data} />
      <Outro data={data} frame={frame} />
      <AbsoluteFill style={{pointerEvents: 'none', boxShadow: 'inset 0 0 120px rgba(0,0,0,.24)'}} />
    </AbsoluteFill>
  );
};
