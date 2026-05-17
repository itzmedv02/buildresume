import React from 'react';
import TemplateOne from './TemplateOne';
import TemplateTwo from './TemplateTwo';
import TemplateThree from './TemplateThree';

const RenderResume = ({ templateId, resumeData, containerWidth }) => {
  const colorPalette = resumeData?.template?.colorPalette || [];

  switch (templateId) {
    case '01':
      return (
        <TemplateOne
          resumeData={resumeData}
          containerWidth={containerWidth}
          colorPalette={colorPalette}
        />
      );
    case '02':
      return (
        <TemplateTwo
          resumeData={resumeData}
          containerWidth={containerWidth}
          colorPalette={colorPalette}
        />
      );
    case '03':
      return (
        <TemplateThree
          resumeData={resumeData}
          containerWidth={containerWidth}
          colorPalette={colorPalette}
        />
      );
    default:
      return (
        <TemplateOne
          resumeData={resumeData}
          containerWidth={containerWidth}
          colorPalette={colorPalette}
        />
      );
  }
};

export default RenderResume;
