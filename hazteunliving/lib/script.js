(function(w, jQuery){

	site = {

		form: null,
		btn_llamamos: null,
		logo: null,
		pos_form: null,


		init:function () {
			
			this.null = $( "logo" ); 
			this.form = $( "form" );
			this.btn_llamamos = $('.btn_llamamos');

			this.pos_form = 115;
	
			getDocWH();

			$( window ).resize(function() {
	
				getDocWH();
			 	site.posicion();

			});	

			 this.btn_site();
			 this.formulario();
			 this.posicion();
		},


		posicion: function()
		{

			if(1024>=docW_)
			{
				site.pos_form = 0;
			}
			else
			{
				site.pos_form = 115;
			}

		},

		btn_site: function() {

			this.btn_llamamos.click(function(){
				const block = document.getElementById('sec_formulario');
                const top = block.getBoundingClientRect().top + window.scrollY - site.pos_form;
                window.scrollTo({top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
			}); 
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
			});
		},
	}
	
	w.site_ = site;

})(window, jQuery);


