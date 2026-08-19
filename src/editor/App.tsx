import React, {useMemo, useState} from 'react';
import {Player as RemotionPlayer} from '@remotion/player';
import {DualTeamSheet} from '../DualTeamSheet';
import {teamSheetData, type Player, type TeamSheetData} from '../team';

type RenderResult = {filename: string; url: string};

const Field = ({label, children, wide = false, optional = false}: {label: string; children: React.ReactNode; wide?: boolean; optional?: boolean}) => (
  <label className={wide ? 'field field--wide' : 'field'}>
    <span>{label}{optional && <small>Optional</small>}</span>
    {children}
  </label>
);

const textUpdate = (setter: React.Dispatch<React.SetStateAction<TeamSheetData>>, key: keyof TeamSheetData) =>
  (event: React.ChangeEvent<HTMLInputElement>) => setter((value) => ({...value, [key]: event.target.value}));

export const App = () => {
  const [data, setData] = useState<TeamSheetData>(() => structuredClone(teamSheetData));
  const [activePanel, setActivePanel] = useState<'fixture' | 'players' | 'style'>('fixture');
  const [activeTeam, setActiveTeam] = useState<'redPlayers' | 'whitePlayers'>('redPlayers');
  const [rendering, setRendering] = useState(false);
  const [result, setResult] = useState<RenderResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const playerProps = useMemo(() => data, [data]);

  const updatePlayer = (team: 'redPlayers' | 'whitePlayers', index: number, patch: Partial<Player>) => {
    setData((value) => ({...value, [team]: value[team].map((player, playerIndex) => playerIndex === index ? {...player, ...patch} : player)}));
  };

  const render = async () => {
    setRendering(true);
    setError(null);
    setResult(null);
    try {
      const response = await fetch('/api/render', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(data)});
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? 'Could not render the video.');
      setResult(payload);
    } catch (renderError) {
      setError(renderError instanceof Error ? renderError.message : 'Could not render the video.');
    } finally {
      setRendering(false);
    }
  };

  const reset = () => {
    setData(structuredClone(teamSheetData));
    setResult(null);
    setError(null);
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div><div className="eyebrow">Matchday motion graphics</div><h1>Team Sheet Studio</h1></div>
        <div className="topbar__actions">
          <button className="button button--quiet" onClick={reset}>Reset sample</button>
          <button className="button button--export" onClick={render} disabled={rendering}>{rendering ? 'Rendering MP4…' : 'Export MP4'}</button>
        </div>
      </header>

      <main className="workspace">
        <section className="preview-panel">
          <div className="preview-heading">
            <div><span>Live preview</span><strong>1080 × 1920 · 12 sec</strong></div>
            <span className="status"><i /> Ready</span>
          </div>
          <div className="player-frame">
            <RemotionPlayer component={DualTeamSheet} inputProps={playerProps} durationInFrames={360} compositionWidth={1080} compositionHeight={1920} fps={30} controls loop style={{width: '100%', height: '100%'}} />
          </div>
          <p className="preview-note">Tip: scrub to the final four seconds to check long names and optional footer copy.</p>
        </section>

        <section className="editor-panel">
          <nav className="tabs" aria-label="Editor sections">
            {(['fixture', 'players', 'style'] as const).map((panel) => (
              <button key={panel} className={activePanel === panel ? 'tab tab--active' : 'tab'} onClick={() => setActivePanel(panel)}>{panel}</button>
            ))}
          </nav>

          <div className="editor-scroll">
            {activePanel === 'fixture' && (
              <div className="form-grid">
                <p className="optional-note">Leave any field blank and it will be removed cleanly from the exported animation.</p>
                <Field label="Event title" wide optional><input placeholder="e.g. Wednesday Football" value={data.teamName} onChange={textUpdate(setData, 'teamName')} /></Field>
                <Field label="Red team name"><input value={data.redTeamName} onChange={textUpdate(setData, 'redTeamName')} /></Field>
                <Field label="White team name"><input value={data.whiteTeamName} onChange={textUpdate(setData, 'whiteTeamName')} /></Field>
                <Field label="Competition" wide optional><input placeholder="e.g. Casual football" value={data.competition} onChange={textUpdate(setData, 'competition')} /></Field>
                <Field label="Fixture strapline" wide optional><input placeholder="e.g. Matchday 08 · Home" value={data.fixtureLabel} onChange={textUpdate(setData, 'fixtureLabel')} /></Field>
                <Field label="Footer notes" wide optional>
                  <textarea rows={4} value={data.substitutes.join('\n')} onChange={(event) => setData((value) => ({...value, substitutes: event.target.value.split('\n').filter(Boolean)}))} />
                </Field>
                <div className="form-section-heading">
                  <h2>Animation wording</h2>
                  <p>Every fixed phrase used in the generated video can be renamed or removed.</p>
                </div>
                <Field label="Versus word" optional><input value={data.versusLabel} onChange={textUpdate(setData, 'versusLabel')} /></Field>
                <Field label="Announcement label" optional><input value={data.announcementLabel} onChange={textUpdate(setData, 'announcementLabel')} /></Field>
                <Field label="Intro title"><input value={data.introTitle} onChange={textUpdate(setData, 'introTitle')} /></Field>
                <Field label="Intro accent title"><input value={data.introTitleAccent} onChange={textUpdate(setData, 'introTitleAccent')} /></Field>
                <Field label="List heading"><input value={data.lineupTitle} onChange={textUpdate(setData, 'lineupTitle')} /></Field>
                <Field label="List kicker" optional><input value={data.lineupKicker} onChange={textUpdate(setData, 'lineupKicker')} /></Field>
                <Field label="Footer heading" optional><input value={data.substitutesLabel} onChange={textUpdate(setData, 'substitutesLabel')} /></Field>
                <Field label="Captain row label" optional><input value={data.captainLabel} onChange={textUpdate(setData, 'captainLabel')} /></Field>
              </div>
            )}

            {activePanel === 'players' && (
              <div>
                <div className="team-toggle" aria-label="Choose team to edit">
                  <button className={activeTeam === 'redPlayers' ? 'team-toggle__button team-toggle__button--active-red' : 'team-toggle__button'} onClick={() => setActiveTeam('redPlayers')}>{data.redTeamName || 'Red team'}</button>
                  <button className={activeTeam === 'whitePlayers' ? 'team-toggle__button team-toggle__button--active-white' : 'team-toggle__button'} onClick={() => setActiveTeam('whitePlayers')}>{data.whiteTeamName || 'White team'}</button>
                </div>
                <p className="team-help">Blank names are hidden. Captain is optional: select C to add one, or select it again to remove it.</p>
                <div className="players-list">
                {data[activeTeam].map((player, index) => (
                  <div className="player-editor" key={index}>
                    <span className="player-editor__index">{String(index + 1).padStart(2, '0')}</span>
                    <input className="number-input" aria-label={`${activeTeam === 'redPlayers' ? 'Red' : 'White'} player ${index + 1} number`} type="number" min={1} max={99} value={player.number} onChange={(event) => updatePlayer(activeTeam, index, {number: Number(event.target.value)})} />
                    <input aria-label={`${activeTeam === 'redPlayers' ? 'Red' : 'White'} player ${index + 1} name`} placeholder="Leave blank to hide" value={player.name} onChange={(event) => updatePlayer(activeTeam, index, {name: event.target.value})} />
                    <button
                      className={player.captain ? 'captain captain--active' : 'captain'}
                      onClick={() => setData((value) => ({
                        ...value,
                        [activeTeam]: value[activeTeam].map((item, itemIndex) => ({
                          ...item,
                          captain: itemIndex === index ? !player.captain : false,
                        })),
                      }))}
                      aria-pressed={Boolean(player.captain)}
                      aria-label={`${player.captain ? 'Remove' : 'Make'} ${player.name || `player ${index + 1}`} ${player.captain ? 'as captain' : 'captain'}`}
                      title={player.captain ? 'Remove captain' : 'Make captain'}
                    >C</button>
                  </div>
                ))}
                </div>
              </div>
            )}

            {activePanel === 'style' && (
              <div>
                <h2>Club colours</h2>
                <p className="section-copy">The accent colour is used for the crest, player numbers and title hits.</p>
                <div className="colour-grid">
                  {(['redTeamColor', 'whiteTeamColor', 'secondary', 'accent'] as const).map((key) => (
                    <Field label={key} key={key}><div className="colour-control"><input type="color" value={data[key]} onChange={textUpdate(setData, key)} /><input value={data[key]} onChange={textUpdate(setData, key)} /></div></Field>
                  ))}
                </div>
                <div className="style-card"><span className="style-card__label">Current direction</span><strong>Matchday poster reveal</strong><p>Each team gets its own full-screen poster, with condensed names, an angled colour cut and stadium texture.</p></div>
              </div>
            )}
          </div>

          <div className="render-message" aria-live="polite">
            {rendering && <p><span className="spinner" /> Rendering 360 frames locally. This can take a minute on the first export.</p>}
            {error && <p className="message message--error">{error}</p>}
            {result && <p className="message message--success">Export complete. <a href={result.url} download={result.filename}>Download {result.filename}</a></p>}
          </div>
        </section>
      </main>
    </div>
  );
};
