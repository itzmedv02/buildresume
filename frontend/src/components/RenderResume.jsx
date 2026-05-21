import React from 'react';
import TemplateOne from './TemplateOne';
import TemplateTwo from './TemplateTwo';
import TemplateThree from './TemplateThree';

const A4_WIDTH_PX = 794;
const A4_HEIGHT_PX = 1123;

const RenderResume = ({ templateId, resumeData, containerWidth }) => {
  const colorPalette = resumeData?.template?.colorPalette || [];
  const previewScale = containerWidth > 0 ? containerWidth / A4_WIDTH_PX : 1;

  const resume = (() => {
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
  })();

  if (containerWidth > 0) {
    return (
      <div
        className="resume-preview-viewport"
        style={{
          width: `${containerWidth}px`,
          height: `${A4_HEIGHT_PX * previewScale}px`,
          overflow: "hidden",
          background: "#ffffff",
        }}
      >
        {resume}
      </div>
    );
  }

  return resume;
};

export default RenderResume;
