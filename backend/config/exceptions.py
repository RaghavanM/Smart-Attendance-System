from rest_framework.views import exception_handler


def custom_exception_handler(exc, context):
    response = exception_handler(exc, context)
    if response is not None:
        data = {'detail': response.data}
        if isinstance(response.data, dict) and 'detail' in response.data:
            data = response.data
        elif isinstance(response.data, list):
            data = {'detail': response.data[0] if response.data else 'Error'}
        else:
            data = response.data
        response.data = data
    return response
