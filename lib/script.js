(function(w, jQuery){

	site = {

		
		btn3: null,
		btn4: null,
		form: null,
		header: null,
		menuUl: null,
		logo: null,
		btnLogo: null,
		bt1_footer: null,
		bt2_footer: null,
		bt3_footer: null,
		btn_plan1: null,
		btn_plan2: null,
		btn_plan3: null,
		btn_comprar: null,
		btn_vender: null,
		flagMenu: true,
		btn_menuMobile: null,
		menu: null,
		flagClickMenuMobile: false,
		st0_menu: null,
		tl_nav: null,
		mobile_nav1: null,
		mobile_nav2: null,
		mobile_nav3: null,


		init:function () {
		
			var isMobile = (/Android|webOS|iPhone|iPad|iPod|BlackBerry/i.test(navigator.userAgent));

			this.btnLogo = $( "#logo" );
			
			this.btn3 = $( "#btn3" );
			this.btn4 = $( "#btn4" );
			this.form = $( "form" );
			this.menu = $("#menu");
			this.menuUl = $("#menu ul");
			this.header = $("#header");
			this.logo = $(".st0_logo");

			
			this.bt3_footer = $( "#bt3_footer" );
			
			this.btn_plan1 = $( "#btn_plan1" );
			this.btn_plan2 = $( "#btn_plan2" );
			this.btn_plan3 = $( "#btn_plan3" );
			this.btn_comprar = $("#btn_comprar");
			this.btn_vender = $("#btn_vender");
			this.btn_menuMobile = $(".mobile-nav");

			this.mobile_nav1 = $("#mobile_nav1");
			this.mobile_nav2 = $("#mobile_nav2");
			this.mobile_nav3 = $("#mobile_nav3");
			
	
			
			this.st0_menu = $('.st0_menu');

			getDocWH();

			$( window ).resize(function() {
	
				getDocWH();
				//site.menuMobile();
				if(docW_>768 && site.flagClickMenuMobile == true)
				{
					console.log('dentro');
					site.cierre_menu(); $(".mobile-nav").attr("aria-expanded","false");
					// if ($(document).scrollTop() > $("#cont_video").position().top-50) {
					// 	site.menuBlanco();
					// }
					// else{
					// 	site.menuNegro();
					// }
				}

			});	

			 this.btn_menu();
			 this.btn_footer();
			 this.colorLogo();
			 this.formulario();
			 this.fancyPrecios();
			 // this.txtMobile();
			 this.menuMobile();
			 // this.cierre_menu();

		},

		menuMobile: function()
		{
			this.btn_menuMobile.click(function(){
				
				if(!site.flagClickMenuMobile)
				{
					site.abre_menu(); $(".mobile-nav").attr("aria-expanded","true");
				}
				else
				{
					site.cierre_menu(); $(".mobile-nav").attr("aria-expanded","false");
				}
			}); 
		},


		animacionMenu: function()
		{
    		this.tl_nav = new TimelineMax({paused: true});

			this.tl_nav.addLabel( "paso1");
	  		this.tl_nav.to(site.mobile_nav1, .2, { y:8, ease:Quad.easeOut}, "paso1");
	  		this.tl_nav.to(site.mobile_nav2, .2, {opacity: 0,  ease:Quad.easeOut}, "paso1");
	  		this.tl_nav.to(site.mobile_nav3, .2, { y: -8, ease:Quad.easeOut}, "paso1");

			this.tl_nav.addLabel( "paso2");
	  		this.tl_nav.to(site.mobile_nav1, .2, {rotation: 45, scaleX: .8, transformOrigin: 'center center', ease:Quad.easeOut}, "paso2");
	  		this.tl_nav.to(site.mobile_nav3, .2, {rotation: -45, scaleX: .8,transformOrigin: 'center center', ease:Quad.easeOut}, "paso2");
		},



		txtMobile: function()
		{
			if(500>=docW_)
			{
				this.btn_comprar.html('Comprar');
				this.btn_vender.html('Vender');
			}
			else
			{
				this.btn_comprar.html('Conseguir mi hogar');
				this.btn_vender.html('Vender mi casa ');
				
			}


		},

		colorLogo: function ()
		{

			$(window).on("scroll touchmove", function() {
				if(site.flagClickMenuMobile)
					return;

				if ($(document).scrollTop() > $("#cont_video").position().top-50) {
					site.menuBlanco();
				}
				else{
					site.menuNegro();
				}
			});
		 },

		menuBlanco: function()
		{
			// console.log('dentro Blanco');

			site.menuUl.removeClass( "blanco" );
			site.menuUl.addClass( "negro" );
			site.header.addClass( "sombra" );
			TweenMax.to(this.logo,.3, { fill: "rgb(0,215,196)" , ease: Quad.easeOut });
			TweenMax.to(this.st0_menu,.3, { fill: "rgb(0,215,196)" , ease: Quad.easeOut });
			TweenMax.to(header, .2, {backgroundColor: '#fff', ease: Quad.easeOut});
		},

		menuNegro: function()
		{
			// console.log('dentro NEGRO');
			site.header.removeClass( "sombra" );
			site.menuUl.removeClass( "negro" );
			site.menuUl.addClass( "blanco" );
			TweenMax.to(this.st0_menu, .3, { fill: "rgb(255,255,255)",  ease: Quad.easeOut});
			TweenMax.to(this.logo, .3, { fill: "rgb(255,255,255)",  ease: Quad.easeOut});
			TweenMax.to(header, .2, {backgroundColor: 'transparent', ease: Quad.easeOut});
		},

		fancyPrecios: function() {
            const video = document.querySelector('a[data-fancybox]');
            if (!video) return;
            let load;
            function prepare() {
                if (load) return load;
                load = new Promise(function (resolve) {
                    const script = document.createElement('script');
                    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/fancybox/3.3.5/jquery.fancybox.min.js';
                    script.onload = script.onerror = resolve;
                    document.head.appendChild(script);
                });
                return load;
            }
            if ('IntersectionObserver' in window) {
                const observer = new IntersectionObserver(function (entries) {
                    if (entries.some(item => item.isIntersecting)) {
                        observer.disconnect();
                        prepare();
                    }
                }, {rootMargin:'350px 0px'});
                observer.observe(video);
            }
            video.addEventListener('focus', prepare, {once:true});
            video.addEventListener('click', function (event) {
                if (jQuery.fancybox || event.ctrlKey || event.metaKey || event.shiftKey) return;
                event.preventDefault();
                prepare().then(function () {
                    if (jQuery.fancybox) video.click();
                    else window.location.assign(video.href);
                });
            });
        },

        btn_menu: function() {

			this.btnLogo.click(function(){
				TweenMax.to(window, 1, {scrollTo:{y:"#seccion_video", autoKill:false}});
				if(768>=docW_)
					site.cierre_menu(); $(".mobile-nav").attr("aria-expanded","false");
			}); 

			
			this.btn3.click(function(){
				TweenMax.to(window, 1, {scrollTo:{y:"#sec_5", autoKill:false}});
				if(768>=docW_)
					site.cierre_menu(); $(".mobile-nav").attr("aria-expanded","false");
			}); 
 
			this.btn4.click(function(){
				TweenMax.to(window, 1, {scrollTo:{y:"#sec_6", autoKill:false}});
				if(768>=docW_)
					site.cierre_menu(); $(".mobile-nav").attr("aria-expanded","false");
			}); 
		},

		btn_footer: function() {

			

			this.bt3_footer.click(function(){
				TweenMax.to(window, 1, {scrollTo:{y:"#sec_5", autoKill:false}});
			}); 
		},

		abre_menu: function()
		{
			site.animacionMenu();
		
			site.tl_nav.play();

			TweenMax.to(this.logo, .3, { fill: "rgb(255,255,255)",  ease: Quad.easeOut});
			TweenMax.to(this.st0_menu, .3, { fill: "rgb(255,255,255)",  ease: Quad.easeOut});
			TweenMax.to(this.menu, .3, { height: '100vh',  ease: Quad.easeOut});
			site.flagClickMenuMobile = true;

		},

		cierre_menu: function()
		{
				site.tl_nav.reverse();

				TweenMax.to(site.menu, .3, { height: 0,  ease: Quad.easeOut});


				// if(768>=docW_)
				// {
				// 	console.log('dentro MENU');

					if ($(document).scrollTop() >= 50 ) {
						site.menuBlanco();
					}
					else{
						site.menuNegro();
					}	
				// }

				site.flagClickMenuMobile = false;
		},

		formulario: function()
		{

			$().ready(function() {

				$("#signupForm").validate({
		
				  submitHandler: function(form) {
				    form.submit();
				  },
				  
				  ignore: ':hidden:not(:checkbox)',
				  
				  errorPlacement: function (error, element) {
				    if (element.is(":checkbox")) {
				      element.closest('label').append(error);
				    } else {
				      error.insertAfter(element);
				    }
				  },

				  
					rules: {
						nombre:{
							required: true,
							placeholder: true
						},
						email: {
							required: true,
							email: true
						},
						telefono: {
			                required: true,
		                    digits: true
		            	},
						agree: 
						{
							required: true
						},
						publi: 
						{
						},
					},
					messages: {
						nombre: {
					      required: "*Nombre obligatorio"
					    },

						telefono: "*Este campo es obligatorio",
						email: "*Introduzca un E-mail válido",
						agree: "*Debes aceptar este campo"
					}
				});

				jQuery.validator.addMethod("placeholder", function(value, element) {
				  return value!=$(element).attr("placeholder");
				}, jQuery.validator.messages.required);

				// //code to hide topic selection, disable for demo
				// var newsletter = $("#newsletter");
				// // newsletter topics are optional, hide at first
				// var inital = newsletter.is(":checked");
				// var topics = $("#newsletter_topics")[inital ? "removeClass" : "addClass"]("gray");
				// var topicInputs = topics.find("input").attr("disabled", !inital);
				// // show when newsletter is checked
				// newsletter.click(function() {
				// 	topics[this.checked ? "removeClass" : "addClass"]("gray");
				// 	topicInputs.attr("disabled", !this.checked);
				// });
			});
		},
	}
	
	w.site_ = site;

})(window, jQuery);


