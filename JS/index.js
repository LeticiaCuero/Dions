document.addEventListener('DOMContentLoaded', () => {
  let slideIndex = 0;
  const slides = document.querySelectorAll('.carrocel-slide');
  if (!slides || slides.length === 0) return;

  const captionContainer = document.querySelector('.slide-caption');
  const captionTitle = captionContainer ? captionContainer.querySelector('.slide-title') : null;
  const captionDesc = captionContainer ? captionContainer.querySelector('.slide-desc') : null;

  function showSlides(n) {
    if (n >= slides.length) slideIndex = 0;
    if (n < 0) slideIndex = slides.length - 1;
    slides.forEach((s, i) => (s.style.display = i === slideIndex ? 'block' : 'none'));

    const current = slides[slideIndex];
    if (current && captionContainer) {
      const title = current.dataset.title || '';
      const desc = current.dataset.desc || '';
      if (captionTitle) captionTitle.textContent = title;
      if (captionDesc) captionDesc.textContent = desc;
      captionContainer.setAttribute('aria-hidden', title === '' && desc === '' ? 'true' : 'false');
      captionContainer.style.display = title || desc ? 'block' : 'none';
    }
  }

  window.plusSlides = (n) => {
    slideIndex += n;
    if (slideIndex >= slides.length) slideIndex = 0;
    if (slideIndex < 0) slideIndex = slides.length - 1;
    showSlides(slideIndex);
  };

  showSlides(slideIndex);
});

document.addEventListener('DOMContentLoaded', () => {
  const stateTexts = {
    'BR-AC': 'Acre — Total de 14.180 paineis solares instalados aproximadamente.',
    'BR-AL': 'Alagoas — Total de 49.875 paineis solares instalados aproximadamente.',
    'BR-AM': 'Amazonas — Total de 15.201 paineis solares instalados aproximadamente.',
    'BR-AP': 'Amapá — Total de 11.494 paineis solares instalados aproximadamente.',
    'BR-BA': 'Bahia — Total de 248.422 paineis solares instalados aproximadamente.',
    'BR-CE': 'Ceará — Total de 125.756 paineis solares instalados aproximadamente.',
    'BR-DF': 'Distrito Federal — Total de 30.610 paineis solares instalados aproximadamente.',
    'BR-ES': 'Espírito Santo — Total de 87.800 paineis solares instalados aproximadamente.',
    'BR-GO': 'Goiás — Total de 167.540 paineis solares instalados aproximadamente.',
    'BR-MA': 'Maranhão — Total de 77.731 paineis solares instalados aproximadamente.',
    'BR-MG': 'Minas Gerais — Total de 347.492 paineis solares instalados aproximadamente.',
    'BR-MS': 'Mato Grosso do Sul — Total de 153.350 paineis solares instalados aproximadamente.',
    'BR-MT': 'Mato Grosso — Total de 205.586 paineis solares instalados aproximadamente.',
    'BR-PA': 'Pará — Total de 139.663 paineis solares instalados aproximadamente.',
    'BR-PB': 'Paraíba — Total de 43.738 paineis solares instalados aproximadamente.',
    'BR-PE': 'Pernambuco — Total de 143.841 paineis solares instalados aproximadamente.',
    'BR-PI': 'Piauí — Total de 79.885 paineis solares instalados aproximadamente.',
    'BR-PR': 'Paraná — Total de 292.167 paineis solares instalados aproximadamente.',
    'BR-RJ': 'Rio de Janeiro — Total de 170.829 paineis solares instalados aproximadamente.',
    'BR-RN': 'Rio Grande do Norte — Total de 106.501 paineis solares instalados aproximadamente.',
    'BR-RO': 'Rondônia — Total de 52.746 paineis solares instalados aproximadamente.',
    'BR-RR': 'Roraima — Total de 8.587 paineis solares instalados aproximadamente.',
    'BR-RS': 'Rio Grande do Sul — Total de 377.905 paineis solares instalados aproximadamente.',
    'BR-SC': 'Santa Catarina — Total de 149.747 paineis solares instalados aproximadamente.',
    'BR-SE': 'Sergipe — Total de 21.963 paineis solares instalados aproximadamente.',
    'BR-SP': 'São Paulo — Total de 630.933 paineis solares instalados aproximadamente.',
    'BR-TO': 'Tocantins — Total de 54.508 paineis solares instalados aproximadamente.'
  };

  const obj = document.querySelector('.map object');
  const tooltip = document.getElementById('map-tooltip');
  if (!tooltip) return;

  
  function attachHandlers(svgRoot) {
    if (!svgRoot) return;
    const states = svgRoot.querySelectorAll('[id^="BR-"]');
    states.forEach((el) => {
      const id = el.id;
      const text = stateTexts[id] || id;

      el.addEventListener('mouseenter', () => {
        tooltip.textContent = text;
        tooltip.style.display = 'block';
        tooltip.setAttribute('aria-hidden', 'false');
      });

      el.addEventListener('mousemove', (ev) => {
        const offset = 12;
        const pageX = (ev.pageX !== undefined) ? ev.pageX : (ev.clientX + window.scrollX);
        const pageY = (ev.pageY !== undefined) ? ev.pageY : (ev.clientY + window.scrollY);
        let x = pageX + offset;
        let y = pageY + offset;

        const ttRect = tooltip.getBoundingClientRect();
        const viewportRight = window.scrollX + window.innerWidth;
        const viewportBottom = window.scrollY + window.innerHeight;

        if (x + ttRect.width > viewportRight) {
          x = Math.max(window.scrollX + 8, viewportRight - ttRect.width - 8);
        }
        if (y + ttRect.height > viewportBottom) {
          y = Math.max(window.scrollY + 8, viewportBottom - ttRect.height - 8);
        }

        tooltip.style.left = x + 'px';
        tooltip.style.top = y + 'px';
      });

      el.addEventListener('mouseleave', () => {
        tooltip.style.display = 'none';
        tooltip.setAttribute('aria-hidden', 'true');
      });
    });
  }

  const tryInlineSVGPath = '/assets/brazil.svg';

  function fetchAndInlineSVG(path) {
    fetch(path).then(res => {
      if (!res.ok) throw new Error('Falha ao buscar SVG: ' + res.status);
      return res.text();
    }).then(svgText => {
      const container = document.querySelector('.map');
      container.insertAdjacentHTML('afterbegin', svgText);
      const inlineSvg = container.querySelector('svg');
      if (inlineSvg) {
        attachHandlers(inlineSvg);
      } else {
        
      }
    }).catch(err => {
      
    });
  }

  if (obj) {
    obj.addEventListener('load', () => {
      let svgDoc;
      try {
        svgDoc = obj.contentDocument;
      } catch (e) {
        svgDoc = null;
      }
      if (svgDoc) {
        attachHandlers(svgDoc);
      } else {
        fetchAndInlineSVG(tryInlineSVGPath);
      }
    });
  } else {
    const existingInline = document.querySelector('.map svg');
    if (existingInline) {
      attachHandlers(existingInline);
    } else {
      fetchAndInlineSVG(tryInlineSVGPath);
    }
  }
});
