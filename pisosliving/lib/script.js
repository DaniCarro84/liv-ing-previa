(function(w, jQuery){

	site = {

		form: null,
		btn_plan1: null,
		btn_plan2: null,
		btn_plan3: null,

		init:function () {
			
			this.form = $( "form" );
			this.btn_plan1 = $( "#btn_plan1" );
			this.btn_plan2 = $( "#btn_plan2" );
			this.btn_plan3 = $( "#btn_plan3" );

			getDocWH();

			$( window ).resize(function() {
	
				getDocWH();
			});	

			 this.formulario();
			 this.fancyPrecios();
		},


		fancyPrecios: function()
		{
		    this.btn_plan1.fancybox();
		    this.btn_plan2.fancybox();
		    this.btn_plan3.fancybox();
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


