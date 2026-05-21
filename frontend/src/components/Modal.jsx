import React, { useEffect } from 'react'
import { modalStyles  as styles } from '../assets/dummystyle'
import { X } from 'lucide-react'

const Modal = ({
  children, isOpen, onClose, title,hideHeader, showActionBtn, actionBtnIcon = null,
  actionBtnText, onActionClick = () => { },
}) => {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if(!isOpen) return null;
  return (
    <div className={styles.overlay} onMouseDown={onClose}>
      <div className={styles.container} onMouseDown={(event) => event.stopPropagation()}>
        {!hideHeader && (
          <div className={styles.header} >
            <h3 className={styles.title} >
             {title}
            </h3>

            {showActionBtn && (
              <button className={styles.actionButton} onClick={onActionClick}>
                {actionBtnIcon}
                {actionBtnText}
              </button>
            )}
          </div>
        )}

        <button type='button' className={styles.closeButton} onClick={onClose} >
          <X size={20}/>
        </button>
        <div className={styles.body} >{children}</div>

      </div>
       
    </div>
  )
}

export default Modal
