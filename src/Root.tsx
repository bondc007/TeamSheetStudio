import {Composition} from 'remotion';
import {DualTeamSheet} from './DualTeamSheet';
import {teamSheetData} from './team';

export const RemotionRoot = () => {
  return (
    <Composition
      id="TeamSheet"
      component={DualTeamSheet}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={360}
      defaultProps={teamSheetData}
    />
  );
};
