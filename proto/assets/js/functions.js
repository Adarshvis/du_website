/*! a11y-dialog 8.1.4 — © Kitty Giraudel */
!function(e,t){"object"==typeof exports&&"undefined"!=typeof module?module.exports=t():"function"==typeof define&&define.amd?define(t):(e="undefined"!=typeof globalThis?globalThis:e||self).A11yDialog=t()}(this,(function(){"use strict";const e=":not([inert]):not([inert] *)",t=':not([tabindex^="-"])',i=":not(:disabled)";var s=[`a[href]${e}${t}`,`area[href]${e}${t}`,`input:not([type="hidden"]):not([type="radio"])${e}${t}${i}`,`input[type="radio"]${e}${t}${i}`,`select${e}${t}${i}`,`textarea${e}${t}${i}`,`button${e}${t}${i}`,`details${e} > summary:first-of-type${t}`,`iframe${e}${t}`,`audio[controls]${e}${t}`,`video[controls]${e}${t}`,`[contenteditable]${e}${t}`,`[tabindex]${e}${t}`];function n(e){(e.querySelector("[autofocus]")||e).focus()}function o(e,t){if(t&&h(e))return e;if(function(e){return(!e.shadowRoot||"-1"!==e.getAttribute("tabindex"))&&!e.matches(":disabled,[hidden],[inert]")}(e))if(e.shadowRoot){let i=r(e.shadowRoot,t);for(;i;){const e=o(i,t);if(e)return e;i=d(i,t)}}else if("slot"===e.localName){const i=e.assignedElements({flatten:!0});t||i.reverse();for(const e of i){const i=o(e,t);if(i)return i}}else{let i=r(e,t);for(;i;){const e=o(i,t);if(e)return e;i=d(i,t)}}return!t&&h(e)?e:null}function r(e,t){return t?e.firstElementChild:e.lastElementChild}function d(e,t){return t?e.nextElementSibling:e.previousElementSibling}const h=e=>!e.shadowRoot?.delegatesFocus&&(e.matches(s.join(","))&&!(e=>!(!e.matches("details:not([open]) *")||e.matches("details>summary:first-of-type"))||!(e.offsetWidth||e.offsetHeight||e.getClientRects().length))(e));function l(e=document){const t=e.activeElement;return t?t.shadowRoot?l(t.shadowRoot)||document.activeElement:t:null}function a(e,t){const[i,s]=function(e){const t=o(e,!0);return[t,t?o(e,!1)||t:null]}(e);if(!i)return t.preventDefault();const n=l();t.shiftKey&&n===i?(s.focus(),t.preventDefault()):t.shiftKey||n!==s||(i.focus(),t.preventDefault())}function u(e,t){return function t(i){if(!i||i===document||i===window)return null;const s=c(i);return s&&(i=s),i.closest(e)||t(i.getRootNode().host)}(t)}function c(e){return e.assignedSlot||(e.parentNode?c(e.parentNode):null)}const f="data-a11y-dialog";class ${$el;id;previouslyFocused;shown;constructor(e){this.$el=e,this.id=this.$el.getAttribute(f)||this.$el.id,this.previouslyFocused=null,this.shown=!1,this.maintainFocus=this.maintainFocus.bind(this),this.bindKeypress=this.bindKeypress.bind(this),this.handleTriggerClicks=this.handleTriggerClicks.bind(this),this.show=this.show.bind(this),this.hide=this.hide.bind(this),this.$el.setAttribute("aria-hidden","true"),this.$el.setAttribute("aria-modal","true"),this.$el.setAttribute("tabindex","-1"),this.$el.hasAttribute("role")||this.$el.setAttribute("role","dialog"),document.addEventListener("click",this.handleTriggerClicks,!0)}destroy(){return this.fire("destroy").defaultPrevented||(this.hide(),document.removeEventListener("click",this.handleTriggerClicks,!0),this.$el.replaceWith(this.$el.cloneNode(!0))),this}show(e){if(this.shown)return this;return this.fire("show",e).defaultPrevented||(this.shown=!0,this.$el.removeAttribute("aria-hidden"),this.previouslyFocused=l(),"BODY"===this.previouslyFocused?.tagName&&e?.target&&(this.previouslyFocused=e.target),"focus"===e?.type?this.maintainFocus():n(this.$el),document.body.addEventListener("focus",this.maintainFocus,!0),this.$el.addEventListener("keydown",this.bindKeypress,!0)),this}hide(e){if(!this.shown)return this;return this.fire("hide",e).defaultPrevented||(this.shown=!1,this.$el.setAttribute("aria-hidden","true"),document.body.removeEventListener("focus",this.maintainFocus,!0),this.$el.removeEventListener("keydown",this.bindKeypress,!0),this.previouslyFocused?.focus?.()),this}on(e,t,i){return this.$el.addEventListener(e,t,i),this}off(e,t,i){return this.$el.removeEventListener(e,t,i),this}fire(e,t){const i=new CustomEvent(e,{detail:t,cancelable:!0});return this.$el.dispatchEvent(i),i}handleTriggerClicks(e){const t=e.composedPath()[0],i=u(`[${f}-show="${this.id}"]`,t),s=u(`[${f}-hide="${this.id}"]`,t),n=u(`[${f}-hide]`,t)&&u('[aria-modal="true"]',t)===this.$el;i&&this.show(e),(s||n)&&this.hide(e)}bindKeypress(e){if(u('[aria-modal="true"]',l())!==this.$el)return;let t=!1;try{t=!!this.$el.querySelector('[popover]:not([popover="manual"]):popover-open')}catch{}"Escape"!==e.key||"alertdialog"===this.$el.getAttribute("role")||t||(e.preventDefault(),this.hide(e)),"Tab"===e.key&&a(this.$el,e)}maintainFocus(){const e=l();u(`[aria-modal="true"], [${f}-ignore-focus-trap]`,e)||n(this.$el)}}function m(){for(const e of document.querySelectorAll("[data-a11y-dialog]"))new $(e)}return"undefined"!=typeof document&&("loading"===document.readyState?document.addEventListener("DOMContentLoaded",m):m()),$}));

/**
* --------------------------------------------------------------------
* jQuery collapsible plugin
* Author: Scott Jehl, scott@filamentgroup.com
* Copyright (c) 2009 Filament Group
* licensed under MIT (filamentgroup.com/examples/mit-license.txt)
*
* Additions by: USF University Communications and Marketing
*         http://www.usf.edu/ucm
*
* --------------------------------------------------------------------
*/

$.fn.collapsible2 = function(reducedMotion){
	return $(this).each(function(){
		/*
		
		Original HTML
		<p id="section-button-id" class="collapsible-button" data-js-controls="section-content-id">Text</p>
		<div id="section-content-id" class="collapsible-content" data-js-labelledby="section-button-id">
			Content
		</div>
		
		Output HTML
		<button type="button" id="section-button-id" class="collapsible-button js-collapsible-button-collapsed" aria-expanded="false" aria-controls="section-content-id">
		<div id="section-content-id" class="collapsible-content js-collapsible-content-collapsed" aria-labelledby="section-button-id" aria-hidden="true">
			Content
		</div>
		*/
		
		
		// Define element attributes
		const buttonID = $(this).attr('id');
		const buttonClass = $(this).attr('class');
		const buttonControls = $(this).attr('data-js-controls');
		
		// Change element to button
		$(this).replaceWith(`<button id="${buttonID}">${$(this).html()}</button>`);
		
		// Define elements
		const collapsibleButton = $(`#${buttonID}`);
		const collapsibleContent = collapsibleButton.next();
		
		// Modify button markup and attributes
		collapsibleButton.attr({
			'type': 'button',
			'class': `${buttonClass} js-collapsible-button-collapsed`,
			'aria-expanded': false,
			'aria-controls': buttonControls
		});

		// Modify content attributes
		collapsibleContent.addClass('js-collapsible-content-collapsed').attr({
			'aria-labelledby': buttonID,
			'aria-hidden': true
		}).removeAttr('data-js-labelledby');

		// NEED TO STILL SORT OUT
		function headerCollapse() {
			$('header .collapsible-button').trigger('collapse');
		}

		$(document).on("click", function() {
			headerCollapse();
		}).on("keydown", function(evt) {
			if (evt.key === 'Escape') {
				headerCollapse();
			}
		});

		$(".header__mobile-content, .header__utilities-menu, .header__nav-menu, #mobile-search-content, #header-search-content").on("click", function(e) {
			e.stopPropagation();
		});

		// Events    
		collapsibleButton
		.on('collapse', function(){
			$(this).addClass('js-collapsible-button-collapsed')
				.removeClass('js-collapsible-button-expanded')
				.attr({'aria-expanded': false});

			
			if ($(this).is('#header-search-button')) {
				collapsibleContent.addClass('js-collapsible-content-collapsed')
				.removeClass('js-collapsible-content-expanded')
				.attr({'aria-hidden': true});
			}
			else {
				if (reducedMotion) {
					$(collapsibleContent).addClass('js-collapsible-content-collapsed')
						.removeClass('js-collapsible-content-expanded')
						.removeAttr('style')
						.attr({'aria-hidden': true});
				}
				else {
					collapsibleContent.slideUp(function(){
						$(this).addClass('js-collapsible-content-collapsed')
							.removeClass('js-collapsible-content-expanded')
							.removeAttr('style')
							.attr({'aria-hidden': true});
					});
				}
				
			}
			
			
		})

		.on('expand', function(){
			$(this).addClass('js-collapsible-button-expanded')
				.removeClass('js-collapsible-button-collapsed')
				.attr({'aria-expanded': true});

			if ($(this).is('#header-search-button')) {
				collapsibleContent.removeClass('js-collapsible-content-collapsed')
				.addClass('js-collapsible-content-expanded')
				.attr({'aria-hidden': false});
			}
			else {
				if (reducedMotion) {
					$(collapsibleContent).removeClass('js-collapsible-content-collapsed')
						.addClass('js-collapsible-content-expanded')
						.removeAttr('style')
						.attr({'aria-hidden': false})
				}
				else {
					collapsibleContent.slideDown(function(){
						$(this).removeClass('js-collapsible-content-collapsed')
							.addClass('js-collapsible-content-expanded')
							.removeAttr('style')
							.attr({'aria-hidden': false});
					});
				}
				
			}
		})

		.on("click", function(){
			if ($(this).is('.js-collapsible-button-collapsed')) {
				// If this toggle is within .global
				if ($(this).parents('header').length) {
					// Find cousin toggles (and their children) and collapse
					//$(this).parent().siblings().find('.toggle[aria-expanded=true]').trigger('collapse');
					$('header .js-collapsible-button-expanded').trigger('collapse');
				}

				$(this).trigger('expand');
			} 
			else {
				$(this).trigger('collapse');
			}
			return false;
		});
	}); 
};


/* DIALOGS */
$.fn.dialogPreservation = function(){
	return $(this).each(function(){
		var dialog = $(this).next();
		var dialogContent = $(this).next().find('.dialog__content');
		var dialogContentHtml = $(dialogContent).html();

		$(this).on('click', function() {
			if ($(dialogContent).html() == '') {
				$(dialogContent).html(dialogContentHtml);
			}
			$(dialog).addClass('dialog-open');
			$('body').addClass('remove-scroll');
		});
	});
};

$.fn.dialogPreservation = function(){
	return $(this).each(function(){
		const dialog = $(this).next();
		const dialogContent = dialog.find('.dialog__content');
		const dialogContentHtml = dialogContent.html();

		$(this).on('click', () => {
			if (dialogContent.html() === '') {
				dialogContent.html(dialogContentHtml);
				
				// Redo the Instagram embed
				if (window.instgrm) {
					window.instgrm.Embeds.process();
				}
			}
			dialog.addClass('dialog-open');
			$('body').addClass('remove-scroll');
		});
	});
};


/* V4 HERO VIDEO */
const heroVideo = (reducedMotion) => {
	const hero = document.getElementById('hero');
	const heroVideo = document.getElementById('hero-video');
	const heroPlayPause = document.getElementById('hero-play-pause');

	heroVideo.controls = false;

	if (!reducedMotion) {
		heroVideo.play();
		heroPlayPause.setAttribute('aria-label', 'Pause');
		heroPlayPause.classList.add('hero__pause');
		heroPlayPause.classList.remove('hero__play');
	}


	heroPlayPause.addEventListener('click', () => {
		if (heroVideo.paused) {
			heroVideo.play();
			heroPlayPause.setAttribute('aria-label', 'Pause');
			heroPlayPause.classList.add('hero__pause');
			heroPlayPause.classList.remove('hero__play');
		}
		else {
			heroVideo.pause();
			heroPlayPause.setAttribute('aria-label', 'Play');
			heroPlayPause.classList.add('hero__play');
			heroPlayPause.classList.remove('hero__pause');
		}
	});
};
			
$('html').addClass('js').removeClass('no-js');


$(document).ready(function() { 
	const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	
	$('.mobile-drawer__content').attr('aria-label', 'Main Navigation');
	$('.collapsible-button').collapsible2(reducedMotion); 
	
	$('.dialog-button').each(function() {
		$(this).replaceWith(`<button type="button" class="${$(this).attr('class')}" data-a11y-dialog-show="${$(this).attr('data-a11y-dialog-show')}">${$(this).html()}</button>`);
	});
	
	$('.dialog-button').dialogPreservation();
	
	$('.mobile-drawer__open-button').on('click', function() {
		$('body').addClass('mobile-remove-scroll');
	});
	
	$('.mobile-drawer__close-button').on('click', function() {
		$('body').removeClass('mobile-remove-scroll');
	});

	$('.dialog-button-close, .dialog__overlay').on('click', function() {
		$('.dialog-open .dialog__content').html('');
		$('.dialog-open').removeClass('.dialog-open');
		$('body').removeClass('remove-scroll');
	});
	
	document.onkeydown = (evt) => {
		evt = evt || window.event;
		if (evt.key === 'Escape') {
			$('.dialog-open .dialog__content').html('');
			$('.dialog-open').removeClass('dialog-open');
			$('body').removeClass('mobile-remove-scroll remove-scroll');
		}
	};

});

/* Function for removing '+' symbol in the global search form */
function initSearchFix() {
  document.querySelectorAll('.search-form').forEach(function (form) {
    form.addEventListener('submit', function (e) {
	 // this will stop the browser encoding
      e.preventDefault();

      const queryInput = this.querySelector('input[name="cludoquery"]');
      const pageInput = this.querySelector('input[name="cludopage"]');
      if (!queryInput) return;

      const query = queryInput.value.trim();
      const page = pageInput ? pageInput.value : '1';

      const url = this.action.replace(/#$/, '')
        + '?cludoquery=' + encodeURIComponent(query)
        + '&cludopage=' + encodeURIComponent(page);

      window.location.href = url;
    });
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initSearchFix);
} else {
  initSearchFix();
}